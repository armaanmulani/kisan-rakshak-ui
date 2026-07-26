import { useState, useEffect, useMemo } from 'react';
import {
  LayoutGrid,
  Bell,
  Cpu,
  CloudSun,
  Settings,
  Sun,
  Battery,
  Wifi,
  WifiOff,
  ShieldAlert,
  Volume2,
  Lightbulb,
  MapPin,
  ChevronRight,
  TrendingUp,
  Leaf,
  X,
  Check,
  Clock,
  Search,
  Menu,
  IndianRupee,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';

/* ---------------------------------------------------------
   TOKENS
   bg-deep:   #14201A   panel: #1C2A20   panel-raised: #223327
   line:      #2E4234
   text-hi:   #F3F1E7   text-mid: #A9BBA9  text-dim: #6E8172
   leaf:      #7CB342   amber(solar/alert): #E8A93D
   danger:    #E85D4E   sky(weather): #4FA8D8
--------------------------------------------------------- */
const C = {
  bg: '#121C16',
  panel: '#1B291F',
  panelRaised: '#213022',
  line: '#2C3E30',
  lineSoft: '#233026',
  hi: '#F4F1E6',
  mid: '#A7BBA6',
  dim: '#65796A',
  leaf: '#7FBB42',
  leafDim: '#3E5A2C',
  amber: '#E8A93D',
  amberDim: '#4A3B1E',
  danger: '#E8604C',
  dangerDim: '#4A2620',
  sky: '#57ACD9',
  skyDim: '#20363F',
};

const ZONES = [
  { id: 'z1', name: 'North Paddy Field', x: 60, y: 40, w: 210, h: 130 },
  { id: 'z2', name: 'East Orchard', x: 300, y: 40, w: 160, h: 130 },
  { id: 'z3', name: 'South Vegetable Plot', x: 60, y: 200, w: 180, h: 110 },
  { id: 'z4', name: 'West Boundary Strip', x: 270, y: 200, w: 190, h: 110 },
];

const DEVICES = [
  {
    id: 'KR-014',
    zone: 'North Paddy Field',
    x: 110,
    y: 90,
    battery: 92,
    solar: 78,
    signal: 4,
    status: 'online',
    lastSeen: 'just now',
    state: 'alert',
  },
  {
    id: 'KR-021',
    zone: 'North Paddy Field',
    x: 220,
    y: 130,
    battery: 88,
    solar: 81,
    signal: 4,
    status: 'online',
    lastSeen: '1 min ago',
    state: 'idle',
  },
  {
    id: 'KR-007',
    zone: 'East Orchard',
    x: 360,
    y: 90,
    battery: 65,
    solar: 55,
    signal: 3,
    status: 'online',
    lastSeen: '3 min ago',
    state: 'idle',
  },
  {
    id: 'KR-033',
    zone: 'East Orchard',
    x: 400,
    y: 145,
    battery: 12,
    solar: 20,
    signal: 2,
    status: 'low-power',
    lastSeen: '6 min ago',
    state: 'idle',
  },
  {
    id: 'KR-009',
    zone: 'South Vegetable Plot',
    x: 120,
    y: 250,
    battery: 74,
    solar: 60,
    signal: 4,
    status: 'online',
    lastSeen: '2 min ago',
    state: 'idle',
  },
  {
    id: 'KR-018',
    zone: 'West Boundary Strip',
    x: 340,
    y: 260,
    battery: 0,
    solar: 0,
    signal: 0,
    status: 'offline',
    lastSeen: '2 hr ago',
    state: 'offline',
  },
];

const ALERTS = [
  {
    id: 1,
    animal: 'Monkey troop',
    zone: 'North Paddy Field',
    device: 'KR-014',
    time: '2 min ago',
    status: 'active',
    action: 'Alarm + strobe firing',
  },
  {
    id: 2,
    animal: 'Cattle (2)',
    zone: 'East Orchard',
    device: 'KR-007',
    time: '41 min ago',
    status: 'deterred',
    action: 'Left after 90s alarm',
  },
  {
    id: 3,
    animal: 'Wild boar',
    zone: 'South Vegetable Plot',
    device: 'KR-009',
    time: '2 hr ago',
    status: 'deterred',
    action: 'Left after 40s alarm',
  },
  {
    id: 4,
    animal: 'Monkey troop',
    zone: 'West Boundary Strip',
    device: 'KR-018',
    time: '5 hr ago',
    status: 'unconfirmed',
    action: 'Device offline before response',
  },
  {
    id: 5,
    animal: 'Cattle (1)',
    zone: 'North Paddy Field',
    device: 'KR-021',
    time: 'Yesterday, 6:14 PM',
    status: 'deterred',
    action: 'Left after 25s alarm',
  },
];

const HOURLY = [
  { h: '12a', n: 0 },
  { h: '2a', n: 1 },
  { h: '4a', n: 2 },
  { h: '6a', n: 4 },
  { h: '8a', n: 1 },
  { h: '10a', n: 0 },
  { h: '12p', n: 0 },
  { h: '2p', n: 0 },
  { h: '4p', n: 1 },
  { h: '6p', n: 3 },
  { h: '8p', n: 5 },
  { h: '10p', n: 2 },
];

const FORECAST = [
  { day: 'Today', cond: 'Clear', hi: 34, lo: 22, rain: 5 },
  { day: 'Mon', cond: 'Partly cloudy', hi: 33, lo: 23, rain: 15 },
  { day: 'Tue', cond: 'Heavy rain', hi: 27, lo: 21, rain: 88 },
  { day: 'Wed', cond: 'Thunderstorm', hi: 26, lo: 20, rain: 72 },
  { day: 'Thu', cond: 'Clear', hi: 31, lo: 22, rain: 10 },
];

function StatusDot({ state }) {
  const color =
    state === 'alert'
      ? C.danger
      : state === 'offline'
      ? C.dim
      : state === 'low-power'
      ? C.amber
      : C.leaf;
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-flex',
        width: 9,
        height: 9,
      }}
    >
      {state === 'alert' && (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 999,
            background: color,
            opacity: 0.6,
            animation: 'kr-ping 1.4s cubic-bezier(0,0,0.2,1) infinite',
          }}
        />
      )}
      <span
        style={{
          position: 'relative',
          width: 9,
          height: 9,
          borderRadius: 999,
          background: color,
          display: 'block',
        }}
      />
    </span>
  );
}

function Pill({ children, tone = 'leaf' }) {
  const map = {
    leaf: { bg: C.leafDim, fg: C.leaf },
    amber: { bg: C.amberDim, fg: C.amber },
    danger: { bg: C.dangerDim, fg: C.danger },
    sky: { bg: C.skyDim, fg: C.sky },
    dim: { bg: '#243128', fg: C.dim },
  };
  const t = map[tone];
  return (
    <span
      style={{
        background: t.bg,
        color: t.fg,
        fontSize: 11,
        fontFamily: "'IBM Plex Mono', monospace",
        padding: '3px 8px',
        borderRadius: 5,
        letterSpacing: 0.3,
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        fontWeight: 600,
      }}
    >
      {children}
    </span>
  );
}

function Card({ children, style, pad = 18 }) {
  return (
    <div
      style={{
        background: C.panel,
        border: `1px solid ${C.line}`,
        borderRadius: 12,
        padding: pad,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, right }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
      }}
    >
      <h3
        style={{
          margin: 0,
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 14,
          fontWeight: 600,
          color: C.hi,
          letterSpacing: 0.2,
        }}
      >
        {children}
      </h3>
      {right}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, tone = 'leaf' }) {
  const t = { leaf: C.leaf, amber: C.amber, danger: C.danger, sky: C.sky }[
    tone
  ];
  return (
    <Card style={{ flex: 1, minWidth: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div
            style={{
              color: C.dim,
              fontSize: 11.5,
              fontFamily: "'IBM Plex Mono', monospace",
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 10,
            }}
          >
            {label}
          </div>
          <div
            style={{
              color: C.hi,
              fontSize: 28,
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 600,
              lineHeight: 1,
            }}
          >
            {value}
          </div>
          {sub && (
            <div style={{ color: C.mid, fontSize: 12, marginTop: 8 }}>
              {sub}
            </div>
          )}
        </div>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: `${t}1c`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={17} color={t} strokeWidth={2} />
        </div>
      </div>
    </Card>
  );
}

function FieldMap({ selected, setSelected }) {
  return (
    <Card pad={0} style={{ overflow: 'hidden' }}>
      <div style={{ padding: '16px 18px 0' }}>
        <SectionLabel
          right={
            <div
              style={{
                display: 'flex',
                gap: 14,
                fontSize: 11,
                color: C.mid,
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 99,
                    background: C.leaf,
                    display: 'inline-block',
                  }}
                />
                Idle
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 99,
                    background: C.danger,
                    display: 'inline-block',
                  }}
                />
                Alert
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 99,
                    background: C.amber,
                    display: 'inline-block',
                  }}
                />
                Low power
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 99,
                    background: C.dim,
                    display: 'inline-block',
                  }}
                />
                Offline
              </span>
            </div>
          }
        >
          Field map — Sharma Farm, Plot 12
        </SectionLabel>
      </div>
      <svg
        viewBox="0 0 500 340"
        style={{ width: '100%', display: 'block', background: '#0F1911' }}
      >
        <defs>
          <pattern
            id="kr-grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path d="M20 0H0V20" fill="none" stroke="#1C2A20" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="500" height="340" fill="url(#kr-grid)" />
        {ZONES.map((z) => (
          <g key={z.id}>
            <rect
              x={z.x}
              y={z.y}
              width={z.w}
              height={z.h}
              rx={10}
              fill="#1A2A1C"
              stroke={C.lineSoft}
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <text
              x={z.x + 10}
              y={z.y + 18}
              fill={C.dim}
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              letterSpacing="0.5"
            >
              {z.name.toUpperCase()}
            </text>
          </g>
        ))}
        {DEVICES.map((d) => {
          const color =
            d.state === 'alert'
              ? C.danger
              : d.state === 'offline'
              ? C.dim
              : d.state === 'low-power'
              ? C.amber
              : C.leaf;
          const isSel = selected === d.id;
          return (
            <g
              key={d.id}
              onClick={() => setSelected(d.id)}
              style={{ cursor: 'pointer' }}
            >
              {d.state === 'alert' && (
                <circle cx={d.x} cy={d.y} r="16" fill={color} opacity="0.28">
                  <animate
                    attributeName="r"
                    values="10;22;10"
                    dur="1.6s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.4;0;0.4"
                    dur="1.6s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle
                cx={d.x}
                cy={d.y}
                r={isSel ? 9 : 7}
                fill={C.bg}
                stroke={color}
                strokeWidth={isSel ? 3 : 2.2}
              />
              <circle cx={d.x} cy={d.y} r="2.4" fill={color} />
              <text
                x={d.x}
                y={d.y - 14}
                textAnchor="middle"
                fill={isSel ? C.hi : C.mid}
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={isSel ? 700 : 400}
              >
                {d.id}
              </text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}

function AlertRow({ a }) {
  const tone =
    a.status === 'active'
      ? 'danger'
      : a.status === 'unconfirmed'
      ? 'amber'
      : 'leaf';
  const label =
    a.status === 'active'
      ? 'Alarm active'
      : a.status === 'unconfirmed'
      ? 'Unconfirmed'
      : 'Deterred';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 4px',
        borderBottom: `1px solid ${C.lineSoft}`,
      }}
    >
      <StatusDot
        state={
          a.status === 'active'
            ? 'alert'
            : a.status === 'unconfirmed'
            ? 'low-power'
            : 'idle'
        }
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ color: C.hi, fontSize: 13.5, fontWeight: 500 }}>
          {a.animal}{' '}
          <span style={{ color: C.dim, fontWeight: 400 }}>· {a.zone}</span>
        </div>
        <div style={{ color: C.dim, fontSize: 12, marginTop: 2 }}>
          {a.action} · {a.device}
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <Pill tone={tone}>{label}</Pill>
        <div
          style={{
            color: C.dim,
            fontSize: 11,
            marginTop: 6,
            fontFamily: "'IBM Plex Mono', monospace",
          }}
        >
          {a.time}
        </div>
      </div>
    </div>
  );
}

function Overview() {
  const [selected, setSelected] = useState('KR-014');
  const dev = DEVICES.find((d) => d.id === selected);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <StatCard
          icon={Cpu}
          label="Devices online"
          value="5 / 6"
          sub="1 offline · West Boundary"
          tone="leaf"
        />
        <StatCard
          icon={ShieldAlert}
          label="Alerts today"
          value="4"
          sub="1 active right now"
          tone="danger"
        />
        <StatCard
          icon={Leaf}
          label="Area protected"
          value="6.4 ac"
          sub="4 field zones"
          tone="leaf"
        />
        <StatCard
          icon={IndianRupee}
          label="Est. crop saved"
          value="₹18,400"
          sub="This month, vs. last season avg"
          tone="amber"
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.5fr 1fr',
          gap: 16,
          alignItems: 'start',
        }}
      >
        <FieldMap selected={selected} setSelected={setSelected} />

        <Card>
          <SectionLabel>Device detail</SectionLabel>
          {dev && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div
                    style={{
                      color: C.hi,
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontWeight: 600,
                      fontSize: 16,
                    }}
                  >
                    {dev.id}
                  </div>
                  <div style={{ color: C.dim, fontSize: 12, marginTop: 2 }}>
                    {dev.zone}
                  </div>
                </div>
                <StatusDot state={dev.state} />
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                }}
              >
                <MiniStat
                  icon={Battery}
                  label="Battery"
                  value={`${dev.battery}%`}
                />
                <MiniStat icon={Sun} label="Solar in" value={`${dev.solar}%`} />
                <MiniStat
                  icon={dev.signal ? Wifi : WifiOff}
                  label="Signal"
                  value={dev.signal ? `${dev.signal}/4 bars` : 'No link'}
                />
                <MiniStat icon={Clock} label="Last seen" value={dev.lastSeen} />
              </div>
              {dev.state === 'alert' ? (
                <div
                  style={{
                    background: C.dangerDim,
                    border: `1px solid #6B372C`,
                    borderRadius: 9,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      color: C.danger,
                      fontSize: 12.5,
                      fontWeight: 600,
                    }}
                  >
                    <ShieldAlert size={14} /> Intrusion in progress
                  </div>
                  <div style={{ color: C.mid, fontSize: 12 }}>
                    Monkey troop detected 2 min ago. Alarm and strobe are firing
                    automatically.
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                    <button style={btnStyle(C.danger, C.bg)}>
                      <Volume2 size={13} /> Extend alarm
                    </button>
                    <button style={btnStyle('transparent', C.mid, C.line)}>
                      <Check size={13} /> Mark resolved
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  style={{
                    ...btnStyle('transparent', C.mid, C.line),
                    justifyContent: 'center',
                    width: '100%',
                  }}
                >
                  <Lightbulb size={13} /> Trigger deterrent manually
                </button>
              )}
            </div>
          )}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <SectionLabel
            right={
              <span
                style={{
                  color: C.dim,
                  fontSize: 11.5,
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              >
                LAST 24H
              </span>
            }
          >
            Detection activity
          </SectionLabel>
          <div style={{ height: 150 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={HOURLY}
                margin={{ top: 0, right: 0, left: -24, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="2 4"
                  stroke={C.lineSoft}
                  vertical={false}
                />
                <XAxis
                  dataKey="h"
                  stroke={C.dim}
                  fontSize={10.5}
                  fontFamily="IBM Plex Mono, monospace"
                  tickLine={false}
                  axisLine={{ stroke: C.line }}
                  interval={1}
                />
                <YAxis
                  stroke={C.dim}
                  fontSize={10.5}
                  fontFamily="IBM Plex Mono, monospace"
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    background: C.panelRaised,
                    border: `1px solid ${C.line}`,
                    borderRadius: 8,
                    fontSize: 12,
                    fontFamily: 'IBM Plex Sans',
                  }}
                  labelStyle={{ color: C.hi }}
                  itemStyle={{ color: C.leaf }}
                  cursor={{ fill: '#ffffff08' }}
                />
                <Bar
                  dataKey="n"
                  name="Detections"
                  radius={[3, 3, 0, 0]}
                  fill={C.leaf}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <SectionLabel right={<Pill tone="danger">1 live</Pill>}>
            Recent alerts
          </SectionLabel>
          <div>
            {ALERTS.slice(0, 4).map((a) => (
              <AlertRow key={a.id} a={a} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value }) {
  return (
    <div
      style={{
        background: C.panelRaised,
        borderRadius: 8,
        padding: '9px 11px',
        border: `1px solid ${C.lineSoft}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          color: C.dim,
          fontSize: 10.5,
          textTransform: 'uppercase',
          letterSpacing: 0.4,
          fontFamily: "'IBM Plex Mono', monospace",
        }}
      >
        <Icon size={11} /> {label}
      </div>
      <div
        style={{
          color: C.hi,
          fontSize: 14.5,
          fontWeight: 600,
          marginTop: 4,
          fontFamily: "'Space Grotesk', sans-serif",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function btnStyle(bg, fg, border) {
  return {
    background: bg,
    color: fg,
    border: border ? `1px solid ${border}` : 'none',
    borderRadius: 7,
    padding: '8px 12px',
    fontSize: 12.5,
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    cursor: 'pointer',
    fontFamily: "'IBM Plex Sans', sans-serif",
  };
}

function AlertsView() {
  const [filter, setFilter] = useState('all');
  const filtered = ALERTS.filter(
    (a) => filter === 'all' || a.status === filter
  );
  return (
    <Card>
      <SectionLabel
        right={
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'active', 'deterred', 'unconfirmed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  ...btnStyle(
                    filter === f ? C.leafDim : 'transparent',
                    filter === f ? C.leaf : C.dim,
                    C.lineSoft
                  ),
                  padding: '5px 10px',
                  fontSize: 11.5,
                  textTransform: 'capitalize',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        }
      >
        All alerts
      </SectionLabel>
      <div>
        {filtered.map((a) => (
          <AlertRow key={a.id} a={a} />
        ))}
      </div>
    </Card>
  );
}

function DevicesView() {
  return (
    <Card pad={0}>
      <div style={{ padding: 18, paddingBottom: 0 }}>
        <SectionLabel>Device fleet — 6 registered</SectionLabel>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}
        >
          <thead>
            <tr
              style={{
                textAlign: 'left',
                color: C.dim,
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                textTransform: 'uppercase',
              }}
            >
              {[
                'Device',
                'Zone',
                'Status',
                'Battery',
                'Solar in',
                'Signal',
                'Last seen',
              ].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '10px 18px',
                    borderBottom: `1px solid ${C.line}`,
                    fontWeight: 500,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DEVICES.map((d) => (
              <tr
                key={d.id}
                style={{ borderBottom: `1px solid ${C.lineSoft}` }}
              >
                <td
                  style={{
                    padding: '12px 18px',
                    color: C.hi,
                    fontWeight: 600,
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                >
                  {d.id}
                </td>
                <td style={{ padding: '12px 18px', color: C.mid }}>{d.zone}</td>
                <td style={{ padding: '12px 18px' }}>
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 7 }}
                  >
                    <StatusDot state={d.state} />
                    <span style={{ color: C.mid, textTransform: 'capitalize' }}>
                      {d.status.replace('-', ' ')}
                    </span>
                  </div>
                </td>
                <td
                  style={{
                    padding: '12px 18px',
                    color: d.battery < 20 ? C.danger : C.mid,
                  }}
                >
                  {d.battery}%
                </td>
                <td style={{ padding: '12px 18px', color: C.mid }}>
                  {d.solar}%
                </td>
                <td style={{ padding: '12px 18px', color: C.mid }}>
                  {d.signal}/4
                </td>
                <td style={{ padding: '12px 18px', color: C.dim }}>
                  {d.lastSeen}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function WeatherView() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card
        style={{
          background: `linear-gradient(135deg, ${C.skyDim}, ${C.panel})`,
          border: `1px solid #2C4653`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: C.sky,
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          <CloudSun size={16} /> REGIONAL WEATHER ADVISORY
        </div>
        <div
          style={{
            color: C.hi,
            fontSize: 18,
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 600,
            marginTop: 10,
          }}
        >
          Heavy rain expected Tuesday — 88% chance
        </div>
        <div
          style={{
            color: C.mid,
            fontSize: 13,
            marginTop: 6,
            lineHeight: 1.5,
            maxWidth: 560,
          }}
        >
          Consider delaying pesticide spraying and check field drainage before
          Tuesday. Devices will switch to reduced-power mode automatically
          during storms.
        </div>
      </Card>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 12,
        }}
      >
        {FORECAST.map((f) => (
          <Card key={f.day} style={{ textAlign: 'center' }}>
            <div
              style={{
                color: C.dim,
                fontSize: 11.5,
                fontFamily: "'IBM Plex Mono', monospace",
                textTransform: 'uppercase',
              }}
            >
              {f.day}
            </div>
            <div
              style={{
                margin: '10px 0',
                color: f.rain > 50 ? C.sky : C.amber,
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {f.cond}
            </div>
            <div
              style={{
                color: C.hi,
                fontSize: 20,
                fontWeight: 600,
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              {f.hi}°
            </div>
            <div style={{ color: C.dim, fontSize: 12.5, marginTop: 2 }}>
              {f.lo}°
            </div>
            <div
              style={{
                marginTop: 10,
                color: C.sky,
                fontSize: 11,
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {f.rain}% rain
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionLabel>7-day rainfall outlook</SectionLabel>
        <div style={{ height: 160 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={[
                ...FORECAST,
                { day: 'Fri', rain: 20 },
                { day: 'Sat', rain: 8 },
              ]}
              margin={{ top: 4, right: 0, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.sky} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={C.sky} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="2 4"
                stroke={C.lineSoft}
                vertical={false}
              />
              <XAxis
                dataKey="day"
                stroke={C.dim}
                fontSize={10.5}
                fontFamily="IBM Plex Mono, monospace"
                tickLine={false}
                axisLine={{ stroke: C.line }}
              />
              <YAxis
                stroke={C.dim}
                fontSize={10.5}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: C.panelRaised,
                  border: `1px solid ${C.line}`,
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: C.hi }}
              />
              <Area
                type="monotone"
                dataKey="rain"
                stroke={C.sky}
                strokeWidth={2}
                fill="url(#rainGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'devices', label: 'Devices', icon: Cpu },
  { id: 'weather', label: 'Weather', icon: CloudSun },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [tab, setTab] = useState('overview');
  const [now, setNow] = useState(new Date());
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
        background: C.bg,
        fontFamily: "'IBM Plex Sans', sans-serif",
        color: C.hi,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
      
        html,
        body,
        #root {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          background: ${C.bg};
        }
      
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
      
        @keyframes kr-ping {
          75%,100% {
            transform: scale(2.4);
            opacity: 0;
          }
        }
      
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
      
        ::-webkit-scrollbar-thumb {
          background: ${C.line};
          border-radius: 4px;
        }
      
        button {
          font-family: inherit;
        }
      `}</style>

      {/* Sidebar */}
      <div
        style={{
          width: collapsed ? 68 : 210,
          flexShrink: 0,
          borderRight: `1px solid ${C.line}`,
          display: 'flex',
          flexDirection: 'column',
          padding: '18px 12px',
          transition: 'width .18s ease',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 6px 22px',
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: C.leaf,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Leaf size={16} color={C.bg} strokeWidth={2.5} />
          </div>
          {!collapsed && (
            <div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 14.5,
                  lineHeight: 1.1,
                }}
              >
                KhetRakshak
              </div>
              <div style={{ fontSize: 10, color: C.dim, letterSpacing: 0.3 }}>
                FIELD GUARDIAN
              </div>
            </div>
          )}
        </div>

        <div
          style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}
        >
          {NAV.map((n) => {
            const active = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                  padding: '9px 10px',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  background: active ? C.panelRaised : 'transparent',
                  color: active ? C.hi : C.mid,
                  fontSize: 13,
                  fontWeight: 500,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                }}
              >
                <n.icon
                  size={16}
                  strokeWidth={2}
                  color={active ? C.leaf : C.dim}
                />
                {!collapsed && n.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{
            background: 'transparent',
            border: `1px solid ${C.line}`,
            borderRadius: 8,
            color: C.dim,
            padding: '8px 0',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Menu size={14} />
        </button>
      </div>

      {/* Main */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {/* Topbar */}
        <div
          style={{
            height: 60,
            flexShrink: 0,
            borderBottom: `1px solid ${C.line}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 22px',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 600,
                fontSize: 15.5,
                textTransform: 'capitalize',
              }}
            >
              {NAV.find((n) => n.id === tab)?.label}
            </div>
            <div style={{ color: C.dim, fontSize: 11.5, marginTop: 1 }}>
              {dateStr} · {timeStr} IST
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                background: C.panel,
                border: `1px solid ${C.line}`,
                borderRadius: 8,
                padding: '6px 10px',
              }}
            >
              <Search size={13} color={C.dim} />
              <span style={{ color: C.dim, fontSize: 12.5 }}>
                Search zone or device…
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: C.amberDim,
                color: C.amber,
                borderRadius: 7,
                padding: '6px 10px',
                fontSize: 11.5,
                fontFamily: "'IBM Plex Mono', monospace",
                fontWeight: 600,
              }}
            >
              <Sun size={13} /> 68% solar reserve
            </div>
            <button
              style={{
                position: 'relative',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Bell size={17} color={C.mid} />
              <span
                style={{
                  position: 'absolute',
                  top: -3,
                  right: -3,
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: C.danger,
                  border: `2px solid ${C.bg}`,
                }}
              />
            </button>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 99,
                background: C.leafDim,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: C.leaf,
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              RS
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 22 }}>
          {tab === 'overview' && <Overview />}
          {tab === 'alerts' && <AlertsView />}
          {tab === 'devices' && <DevicesView />}
          {tab === 'weather' && <WeatherView />}
          {tab === 'settings' && (
            <Card style={{ maxWidth: 480 }}>
              <SectionLabel>Farm profile</SectionLabel>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  fontSize: 13,
                }}
              >
                {[
                  ['Farm name', 'Sharma Farm, Plot 12'],
                  ['Owner', 'Ramesh Sharma'],
                  ['Location', 'Baihar, Madhya Pradesh'],
                  ['SMS alerts to', '+91 98xxx xxxxx'],
                  ['Alert language', 'Hindi'],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '9px 0',
                      borderBottom: `1px solid ${C.lineSoft}`,
                    }}
                  >
                    <span style={{ color: C.dim }}>{k}</span>
                    <span style={{ color: C.hi, fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
