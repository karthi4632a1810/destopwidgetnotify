import React from 'react'

export default function WizardStepper({ steps, currentStep, onStepClick }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => {
        const isCompleted = step.id < currentStep
        const isCurrent   = step.id === currentStep
        const isLast      = i === steps.length - 1

        return (
          <div key={step.id} className="flex items-center flex-1">
            {/* Step node */}
            <button
              onClick={() => onStepClick?.(step.id)}
              disabled={step.id > currentStep}
              className={`
                flex flex-col items-center gap-1.5 group transition-all duration-200
                ${step.id > currentStep ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}
              `}
              title={step.label}
            >
              <div className={`
                w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-200
                ${isCompleted ? 'bg-brand-500 text-white shadow-glow-sm' :
                  isCurrent   ? 'bg-brand-500/20 text-brand-400 border-2 border-brand-500/60 shadow-glow-sm' :
                               'bg-white/5 text-text-muted border border-white/10'}
              `}>
                {isCompleted ? (
                  <svg viewBox="0 0 14 12" className="w-3.5 h-3" fill="none" stroke="white" strokeWidth={2}>
                    <path d="M1.5 6l4 4 7-8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : step.id}
              </div>
              <div className="text-center min-w-0">
                <p className={`text-2xs font-semibold leading-tight ${isCurrent ? 'text-brand-400' : isCompleted ? 'text-text-secondary' : 'text-text-muted'}`}>
                  {step.label}
                </p>
              </div>
            </button>

            {/* Connector line */}
            {!isLast && (
              <div className="flex-1 h-px mx-2 mt-[-14px] relative">
                <div className="absolute inset-0 bg-white/8 rounded-full" />
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-brand-500 transition-all duration-500"
                  style={{ width: isCompleted ? '100%' : '0%' }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
