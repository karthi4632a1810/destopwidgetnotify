import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWidgets } from '../../hooks/useWidgets'
import { useCSV } from '../../hooks/useCSV'
import WizardStepper from '../../components/wizard/WizardStepper'
import Step1Source from './Step1Source'
import Step2File from './Step2File'
import Step3Name from './Step3Name'
import Step4Mapping from './Step4Mapping'
import Step5DateFormat from './Step5DateFormat'
import Step6Preview from './Step6Preview'
import Step7Confirm from './Step7Confirm'

const STEPS = [
  { id: 1, label: 'Data Source',   desc: 'Choose input type' },
  { id: 2, label: 'Select File',   desc: 'Pick CSV file' },
  { id: 3, label: 'Widget Name',   desc: 'Name your widget' },
  { id: 4, label: 'Map Columns',   desc: 'Map CSV columns' },
  { id: 5, label: 'Date Format',   desc: 'Parse deadlines' },
  { id: 6, label: 'Preview',       desc: 'Review widget' },
  { id: 7, label: 'Create',        desc: 'Launch widget' },
]

const DEFAULT_CONFIG = {
  source: 'csv',
  csvPath: '',
  name: '',
  columnMapping: { taskName: '', deadline: '', priority: '', owner: '' },
  dateFormat: 'auto',
  accentColor: '#6366f1',
  alwaysOnTop: true,
  clickThrough: false,
  opacity: 0.92,
  compactMode: false,
  notificationRules: [
    { offsetMinutes: 10080, enabled: true },  // 7 days
    { offsetMinutes: 1440,  enabled: true },  // 1 day
    { offsetMinutes: 60,    enabled: true },  // 1 hour
    { offsetMinutes: 10,    enabled: true },  // 10 min
  ],
}

export default function CreateWidget() {
  const navigate = useNavigate()
  const { createWidget } = useWidgets()
  const csv = useCSV()

  const [step, setStep]       = useState(1)
  const [config, setConfig]   = useState(DEFAULT_CONFIG)
  const [creating, setCreating] = useState(false)
  const [error, setError]     = useState(null)

  const updateConfig = useCallback((partial) => {
    setConfig((prev) => ({ ...prev, ...partial }))
  }, [])

  const next = () => setStep((s) => Math.min(s + 1, 7))
  const back = () => setStep((s) => Math.max(s - 1, 1))
  const goTo = (n) => { if (n <= step) setStep(n) }

  const handleCreate = async () => {
    setCreating(true)
    setError(null)
    try {
      await createWidget({
        name: config.name,
        csvPath: config.csvPath,
        columnMapping: config.columnMapping,
        dateFormat: config.dateFormat,
        accentColor: config.accentColor,
        alwaysOnTop: config.alwaysOnTop,
        clickThrough: config.clickThrough,
        opacity: config.opacity,
        compactMode: config.compactMode,
        notificationRules: config.notificationRules,
      })
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const stepProps = { config, updateConfig, csv, onNext: next, onBack: back, onGoTo: goTo }

  return (
    <div className="flex flex-col h-full page-enter">
      {/* Header */}
      <div className="px-8 pt-6 pb-5 border-b border-white/5">
        <h1 className="text-xl font-bold text-text-primary tracking-tight">Create Widget</h1>
        <p className="text-sm text-text-muted mt-1">Set up a new countdown widget from your CSV file</p>
      </div>

      {/* Stepper */}
      <div className="px-8 pt-5">
        <WizardStepper steps={STEPS} currentStep={step} onStepClick={goTo} />
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        {step === 1 && <Step1Source {...stepProps} />}
        {step === 2 && <Step2File {...stepProps} />}
        {step === 3 && <Step3Name {...stepProps} />}
        {step === 4 && <Step4Mapping {...stepProps} />}
        {step === 5 && <Step5DateFormat {...stepProps} />}
        {step === 6 && <Step6Preview {...stepProps} />}
        {step === 7 && (
          <Step7Confirm
            {...stepProps}
            creating={creating}
            error={error}
            onConfirm={handleCreate}
          />
        )}
      </div>
    </div>
  )
}
