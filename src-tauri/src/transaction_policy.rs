use serde_json::{json, Value};

pub const REASONS: [&str; 5] = ["Salah memasukkan nominal", "Salah metode pembayaran", "Pembayaran tercatat dua kali", "Pembayaran sebenarnya belum diterima", "Alasan lainnya"];
pub fn active_paid(t: &Value) -> i64 {
    t["payments"].as_array().into_iter().flatten().filter(|p| p["cancelled"] != true).map(|p| p["amount"].as_i64().unwrap_or(0)).sum()
}
pub fn active(t: &Value) -> bool { t["draft"] != true && t["deletedAt"].is_null() && t["status"] != "Dibatalkan" }
fn content(t: &Value) -> Value {
    json!([t["customerId"],t["customer"],t["date"],t["items"],t["discount"],t["discountInput"],t["notes"],t["deadline"],t["editorContext"],t["draft"].as_bool().unwrap_or(false)])
}
pub fn validate(t: &Value, old: Option<&Value>, payment_operation: bool) -> Result<(), String> {
    let total = super::transaction_total(t).1;
    let mut ids = std::collections::HashSet::new();
    for p in t["payments"].as_array().into_iter().flatten() {
        let amount=p["amount"].as_i64().ok_or("Nominal pembayaran tidak valid.")?;
        if amount<=0 || amount>9_007_199_254_740_991 || !ids.insert(p["id"].as_str().filter(|s|!s.is_empty()).ok_or("ID pembayaran wajib.")?) {return Err("Pembayaran harus Rupiah positif dengan ID unik.".into())}
    }
    if active_paid(t)>total {return Err("Pembayaran aktif melebihi total nota.".into())}
    let Some(old)=old else{return Ok(())};
    if !old["deletedAt"].is_null(){return Err("Nota di Tempat Sampah tidak dapat diubah.".into())}
    if old["draft"]!=true && t["draft"]==true {return Err("Nota final tidak dapat menjadi draft.".into())}
    let changed=content(t)!=content(old);
    if old["status"]=="Dibatalkan" && (changed||old["status"]!=t["status"]||old["payments"]!=t["payments"]){return Err("Nota dibatalkan bersifat baca saja.".into())}
    if old["draft"]!=true {
        if old["payments"]!=t["payments"] && !payment_operation{return Err("Pembayaran tambahan dan koreksi hanya melalui Pembayaran & Piutang.".into())}
        if payment_operation {
            if changed || old["status"]!=t["status"] { return Err("Operasi pembayaran tidak boleh mengubah isi atau status pesanan.".into()) }
            for payment in old["payments"].as_array().into_iter().flatten(){
                let next=t["payments"].as_array().and_then(|ps|ps.iter().find(|p|p["id"]==payment["id"])).ok_or("Data pembayaran berubah. Muat ulang sebelum mencoba lagi.")?;
                if next!=payment {
                    if payment["cancelled"]==true||next["cancelled"]!=true||next["amount"]!=payment["amount"]||next["method"]!=payment["method"]||next["date"]!=payment["date"] {return Err("Pembayaran historis tidak boleh ditimpa.".into())}
                }
            }
        }
        if changed && (!active(old)||super::transaction_total(old).1<=active_paid(old)){return Err("Nota lunas atau dibatalkan tidak dapat diedit.".into())}
        if total<active_paid(old){return Err("Total nota tidak boleh lebih kecil dari pembayaran aktif.".into())}
    }
    if old["status"]!="Dibatalkan" && t["status"]=="Dibatalkan" {
        if old["draft"]==true||old["payments"].as_array().is_some_and(|ps|ps.iter().any(|p|p["cancelled"]!=true)){return Err("Nota memiliki pembayaran aktif atau masih draft; pembatalan ditolak. Pengembalian uang nyata belum didukung.".into())}
        if t["cancellationReason"].as_str().unwrap_or("").trim().is_empty(){return Err("Alasan pembatalan nota wajib diisi.".into())}
    }
    for event in old["history"].as_array().into_iter().flatten(){if !t["history"].as_array().is_some_and(|events|events.contains(event)){return Err("Riwayat sebelumnya harus dipertahankan.".into())}}
    Ok(())
}

pub fn payment_change(t:&Value,request:&Value,cancel:bool)->Result<Value,String>{
    if !active(t){return Err("Nota ini tidak dapat menerima perubahan pembayaran.".into())}
    let mut next=t.clone();
    let mut payments=t["payments"].as_array().cloned().unwrap_or_default();
    let now=chrono::Utc::now().to_rfc3339();
    let description=if cancel {
        let id=request["paymentId"].as_str().ok_or("ID pembayaran wajib.")?;
        let reason=request["reason"].as_str().unwrap_or("");let note=request["note"].as_str().unwrap_or("").trim();
        if !REASONS.contains(&reason)||(reason=="Alasan lainnya"&&note.is_empty()){return Err("Alasan pembatalan wajib diisi; Alasan lainnya memerlukan penjelasan.".into())}
        let p=payments.iter_mut().find(|p|p["id"]==id).ok_or("Pembayaran tidak ditemukan.")?;
        if p["cancelled"]==true{return Err("Pembayaran sudah dibatalkan.".into())}
        p["cancelled"]=json!(true);p["cancelledAt"]=json!(now);p["cancellationReason"]=json!(reason);if !note.is_empty(){p["cancellationNote"]=json!(note)}
        format!("Pembayaran Rp{} dibatalkan. {} {}",p["amount"],reason,note)
    }else{
        let p=&request["payment"];
        if let Some(existing)=payments.iter().find(|old|old["id"]==p["id"]){if existing==p{return Ok(t.clone())}return Err("ID pembayaran sudah dipakai.".into())}
        let amount=p["amount"].as_i64().ok_or("Nominal pembayaran tidak valid.")?;
        let remaining=super::transaction_total(t).1-active_paid(t);
        if p["id"].as_str().unwrap_or("").is_empty()||p["cancelled"]==true||amount<=0||amount>remaining||!matches!(p["method"].as_str(),Some("Tunai"|"Transfer"))||chrono::DateTime::parse_from_rfc3339(p["date"].as_str().unwrap_or("")).is_err(){return Err("Pembayaran harus Rupiah positif dan tidak melebihi sisa terbaru.".into())}
        payments.push(p.clone());format!("Pembayaran {}: Rp{}",p["method"].as_str().unwrap_or(""),amount)
    };
    next["payments"]=json!(payments);let mut history=t["history"].as_array().cloned().unwrap_or_default();
    history.push(json!({"id":format!("payment-event-{}-{}",if cancel{request["paymentId"].as_str().unwrap_or("")}else{request["payment"]["id"].as_str().unwrap_or("")},now),"date":now,"type":if cancel{"pembayaran-dibatalkan"}else{"pembayaran"},"description":description}));next["history"]=json!(history);
    validate(&next,Some(t),true)?;Ok(next)
}
