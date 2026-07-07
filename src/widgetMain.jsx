import React from 'react'
import ReactDOM from 'react-dom/client'
import WidgetWindow from './widgets/WidgetWindow'
import './styles/index.css'
import './styles/widget.css'

ReactDOM.createRoot(document.getElementById('widget-root')).render(
  <React.StrictMode>
    <WidgetWindow />
  </React.StrictMode>
)
