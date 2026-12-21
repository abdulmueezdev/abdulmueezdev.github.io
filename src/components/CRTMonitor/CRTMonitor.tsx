import { useCRTRenderer } from '../../hooks/useCRTRenderer'
import { useMonitorTilt } from '../../hooks/useMonitorTilt'

export function CRTMonitor() {
  const { canvasRef, waveform, toggleSignal } = useCRTRenderer()
  const shellRef = useMonitorTilt()

  return (
    <div className="hero-monitor">
      <div className="monitor-shell" ref={shellRef}>
        <img src="/assets/field-monitor.webp" alt="" width={900} height={900} fetchPriority="high" />
        <div className="crt-glass">
          <span className="bootline" aria-hidden="true">
            am@cloud:~$ plot <span>{waveform ? 'waveform' : 'terrain'}</span>
          </span>
          <canvas ref={canvasRef} aria-hidden="true"></canvas>
          <span className="phosphor" aria-hidden="true"></span>
        </div>
      </div>
      <button
        className="signal-switch"
        type="button"
        onClick={toggleSignal}
        aria-pressed={waveform}
        aria-label={`Switch signal to ${waveform ? 'terrain' : 'waveform'}`}
      >
        <span aria-hidden="true">⇄</span> Switch signal
      </button>
    </div>
  )
}
