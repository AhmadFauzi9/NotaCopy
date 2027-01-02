import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/typography.css'
import './styles/transaction-list.css'
import './styles/ui-patterns.css'
import './styles/settings-responsive.css'
import './styles/smart-input.css'
import './styles/controls.css'
import './styles/section-cards.css'
import './styles/checkout.css'
import './styles/service-picker-desktop.css'
import './styles/responsive-fit.css'
import App from './App.tsx'
import './styles/feedback.css'
import './styles/drive-schedule.css'
import './styles/qa014.css'
import './styles/business-profile.css'
import './styles/settings-refinement.css'
import './styles/backup-history.css'
import './styles/viewport-layout.css'
import './styles/modal-actions.css'
import './styles/receivable-cards.css'
import './styles/theme.css'
import './styles/actions.css'
import './styles/invoice-actions-v3.css'
import './styles/orders-layout.css'
import './styles/form-height.css'
import './styles/back-navigation.css'
import './styles/icon-control-size.css'
import {FeedbackHost} from './components/ui/FeedbackHost'
import { AppDialogHost } from './components/ui/AppDialogHost'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <AppDialogHost />
    <FeedbackHost />
  </StrictMode>,
)

import './styles/action-surfaces.css'
