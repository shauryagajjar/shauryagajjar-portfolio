import { ProjectItem } from '../data/portfolio';

/**
 * Renders the inline visual preview inside an expanded project dossier,
 * faithfully preserving each product's real visual identity:
 * - Trovio: deep obsidian-violet AI library UI
 * - AURA: engineering perception/control architecture + clearly marked hardware photo placeholder
 * - Budget Buddy: clean student financial literacy interface
 * - Lumen: authentic #020604 black + #00ff66 phosphor-green monospace terminal UI
 */
export default function ProjectPreview({ project }: { project: ProjectItem }) {
  if (project.id === 'trovio') {
    return (
      <div
        className="mt-4 overflow-hidden rounded-[8px] border border-white/10"
        style={{ background: '#090811' }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[12px] text-[#A5A1B5]">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span>gettrovio.vercel.app</span>
          <span className="w-8" />
        </div>
        <div className="p-4 text-[13px] leading-relaxed">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-white">Trovio</span>
            <span className="text-[12px] text-[#C4A5FF]">Android · AI Library</span>
          </div>
          <p className="mt-2 text-[16px] font-medium tracking-tight text-white">
            Your internet finds a home.
          </p>
          <div
            className="mt-3 rounded-[6px] border border-[#C4A5FF]/20 px-3 py-2 text-[12.5px] text-[#C4A5FF]/85"
            style={{ background: '#111020' }}
          >
            Search saved links in natural language...
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div
              className="rounded-[6px] border border-[#742BFA]/45 p-2.5"
              style={{ background: '#141126' }}
            >
              <div className="text-[11px] text-[#C4A5FF]">Android Share Sheet</div>
              <div className="mt-0.5 font-medium text-white">Auto-extracted link & summary</div>
              <div className="mt-0.5 text-[12px] text-[#A5A1B5]">
                Title, description & thumbnail captured automatically.
              </div>
            </div>
            <div
              className="rounded-[6px] border border-white/10 p-2.5"
              style={{ background: '#111020' }}
            >
              <div className="text-[11px] text-[#A5A1B5]">Smart Folders</div>
              <div className="mt-0.5 font-medium text-white">Organized by Gemini AI</div>
              <div className="mt-0.5 text-[12px] text-[#A5A1B5]">
                Categorized and ready to rediscover anytime.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.id === 'aura') {
    return (
      <div className="mt-4 overflow-hidden rounded-[8px] border border-white/12 bg-[#16181c]">
        <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[12px] text-[#8c8c8c]">
          <span>AURA · System Overview</span>
          <span>Robofest Gujarat</span>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
          {/* Technical perception & control schematic */}
          <div className="rounded-[6px] border border-white/10 bg-[#121417] p-3">
            <div className="font-mono text-[11px] text-[#8c8c8c]">Architecture</div>
            <div className="mt-2 space-y-2 text-[12.5px]">
              <div className="rounded border border-[#1590ff]/35 bg-[#1590ff]/8 px-2.5 py-1.5">
                <div className="font-medium text-[#fafafa]">Raspberry Pi 5</div>
                <div className="text-[11.5px] text-[#8c8c8c]">
                  Picamera2 · OpenCV · NumPy · Lane, signal & obstacle perception
                </div>
              </div>
              <div className="pl-2 font-mono text-[11px] text-[#1590ff]">↓ serial control</div>
              <div className="rounded border border-white/12 bg-white/[0.03] px-2.5 py-1.5">
                <div className="font-medium text-[#fafafa]">ESP32</div>
                <div className="text-[11.5px] text-[#8c8c8c]">
                  Real-time motor control & sensor-assisted actuation
                </div>
              </div>
            </div>
          </div>

          {/* Honest, clearly marked real photograph placeholder */}
          <div className="flex flex-col items-center justify-center rounded-[6px] border border-dashed border-white/20 bg-[#141619] p-4 text-center">
            <div className="font-mono text-[11px] text-[#8c8c8c]">
              [AURA Photograph Placeholder]
            </div>
            <p className="mt-1.5 max-w-[210px] text-[12px] leading-snug text-[#6e6e6e]">
              Add real photographs of the AURA robot, electronics wiring, or Robofest Gujarat
              setup here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (project.id === 'budget-buddy') {
    return (
      <div className="mt-4 overflow-hidden rounded-[8px] border border-white/12 bg-[#f8fafc] text-[#0f172a]">
        <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-white px-3.5 py-2 text-[12px] text-[#64748b]">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span>budgetxbuddy.vercel.app</span>
          <span className="w-8" />
        </div>
        <div className="p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[14px] font-semibold text-[#0f172a]">Budget Buddy</span>
            <span className="text-[12px] text-[#64748b]">Student Financial Literacy</span>
          </div>
          <p className="mt-2 text-[15px] font-medium text-[#0f172a]">
            Making budgeting and money management easier to understand.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { label: 'Budgeting', detail: 'Clear everyday planning basics' },
              { label: 'Money Habits', detail: 'Accessible student guidance' },
              { label: 'Concepts', detail: 'Plain-language financial learning' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[6px] border border-[#e2e8f0] bg-white p-2.5"
              >
                <div className="text-[12.5px] font-semibold text-[#0f172a]">{item.label}</div>
                <div className="mt-0.5 text-[11.5px] text-[#475569]">{item.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // LUMEN — Authentic #020604 black + #00ff66 terminal aesthetic preserved verbatim
  return (
    <div
      className="mt-4 overflow-hidden rounded-[6px] border border-[#0a5c2c] font-mono"
      style={{ background: '#020604', color: '#eafff1' }}
    >
      <div
        className="flex items-center justify-between border-b px-3.5 py-2 text-[12px]"
        style={{ borderColor: '#0b2215' }}
      >
        <div>
          <span className="font-bold text-[#eafff1]">lumen</span>
          <span className="ml-2 text-[11px] text-[#3aa66c]">by shaurya gajjar</span>
        </div>
        <span className="text-[11px] text-[#2b7a4c]">android · webview</span>
      </div>
      <div className="p-4 text-[13px] leading-relaxed">
        <div className="text-[12px] text-[#3aa66c]">
          <span className="font-bold text-[#00ff66]">$</span> lumen --about
          <span
            aria-hidden="true"
            className="ml-1.5 inline-block h-[13px] w-[7px] align-[-2px]"
            style={{ background: '#00ff66' }}
          />
        </div>
        <div className="mt-2 text-[17px] font-bold tracking-tight text-[#eafff1]">
          youtube without <span className="text-[#00ff66]">shorts</span>.
        </div>
        <p className="mt-1.5 text-[12.5px] text-[#bfe9d2]">
          distraction-free youtube in a lightweight android webview — shorts filtered out, regular
          videos, subscriptions, search &amp; playlists intact.
        </p>
        <div
          className="mt-3 border px-3 py-2 text-[12px]"
          style={{ borderColor: '#0a5c2c', background: '#04170c', color: '#00ff66' }}
        >
          &gt; getlumenapp.vercel.app
        </div>
      </div>
    </div>
  );
}
