import type { BgId } from '../types';

// Seeded random for deterministic positioning
const sr = (seed: number) => {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
};

export default function BgLayer({ id }: { id: BgId }) {
  const base: React.CSSProperties = {
    position: 'absolute', inset: 0, width: '100%', height: '100%',
  };

  switch (id) {
    case 'stars': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#0d0221"/>
        {Array.from({length:80},(_,i)=>(
          <circle key={i} cx={sr(i)*400} cy={sr(i+80)*600} r={sr(i+160)*1.5+0.3}
            fill="white" opacity={sr(i+240)*0.8+0.2}>
            <animate attributeName="opacity" values={`${sr(i+240)*0.8+0.2};${sr(i+320)*0.4+0.1};${sr(i+240)*0.8+0.2}`}
              dur={`${sr(i+400)*3+2}s`} repeatCount="indefinite"/>
          </circle>
        ))}
        <circle cx="200" cy="100" r="40" fill="none" stroke="rgba(255,255,200,0.15)" strokeWidth="1"/>
        <circle cx="200" cy="100" r="25" fill="rgba(255,255,180,0.05)"/>
      </svg>
    );

    case 'bokeh': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bg1"><stop offset="0%" stopColor="#1a0533"/><stop offset="100%" stopColor="#0d0221"/></radialGradient>
        </defs>
        <rect width="400" height="600" fill="url(#bg1)"/>
        {[
          {cx:80,cy:150,r:60,c:'#8b5cf6'},{cx:300,cy:80,r:45,c:'#ec4899'},{cx:200,cy:300,r:80,c:'#6366f1'},
          {cx:50,cy:450,r:50,c:'#a78bfa'},{cx:350,cy:400,r:65,c:'#f472b6'},{cx:150,cy:500,r:40,c:'#818cf8'},
          {cx:320,cy:250,r:55,c:'#c084fc'},{cx:100,cy:300,r:35,c:'#fb7185'},
        ].map((b,i)=>(
          <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill={b.c} opacity="0.15" filter="blur(20px)">
            <animate attributeName="r" values={`${b.r};${b.r*1.2};${b.r}`} dur={`${3+i*0.7}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>
    );

    case 'waves': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#0ea5e9"/>
        {[
          {y:500,c:'rgba(255,255,255,0.15)',d:'4s'},{y:480,c:'rgba(255,255,255,0.2)',d:'3.5s'},
          {y:460,c:'rgba(255,255,255,0.25)',d:'3s'},{y:440,c:'rgba(255,255,255,0.3)',d:'2.5s'},
          {y:420,c:'rgba(255,255,255,0.2)',d:'4.5s'},
        ].map((w,i)=>(
          <path key={i} fill={w.c} d={`M0,${w.y} Q100,${w.y-30} 200,${w.y} Q300,${w.y+30} 400,${w.y} L400,600 L0,600 Z`}>
            <animate attributeName="d"
              values={`M0,${w.y} Q100,${w.y-30} 200,${w.y} Q300,${w.y+30} 400,${w.y} L400,600 L0,600 Z;M0,${w.y+20} Q100,${w.y-10} 200,${w.y+20} Q300,${w.y+50} 400,${w.y+20} L400,600 L0,600 Z;M0,${w.y} Q100,${w.y-30} 200,${w.y} Q300,${w.y+30} 400,${w.y} L400,600 L0,600 Z`}
              dur={w.d} repeatCount="indefinite"/>
          </path>
        ))}
      </svg>
    );

    case 'confetti': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#fdf6e3"/>
        {Array.from({length:40},(_,i)=>{
          const colors=['#ec4899','#8b5cf6','#06b6d4','#f59e0b','#10b981','#ef4444'];
          const c=colors[i%colors.length], x=sr(i)*400, y=sr(i+40)*600, w=sr(i+80)*12+4, h=sr(i+120)*6+3;
          return <rect key={i} x={x} y={y} width={w} height={h} fill={c} opacity="0.8" rx="1"
            transform={`rotate(${sr(i+160)*360},${x+w/2},${y+h/2})`}>
            <animate attributeName="y" values={`${y};${y+600}`} dur={`${sr(i+200)*4+3}s`} repeatCount="indefinite"/>
          </rect>;
        })}
      </svg>
    );

    case 'hearts': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="hg"><stop offset="0%" stopColor="#fce7f3"/><stop offset="100%" stopColor="#fbcfe8"/></radialGradient></defs>
        <rect width="400" height="600" fill="url(#hg)"/>
        {Array.from({length:20},(_,i)=>{
          const x=sr(i)*360+20, y=sr(i+20)*560+20, s=sr(i+40)*24+8;
          const colors=['#ec4899','#f43f5e','#db2777','#be185d'];
          return <text key={i} x={x} y={y} fontSize={s} textAnchor="middle" fill={colors[i%4]} opacity={sr(i+60)*0.5+0.3}>
            ♥<animate attributeName="opacity" values={`${sr(i+60)*0.5+0.3};${sr(i+80)*0.3+0.1};${sr(i+60)*0.5+0.3}`}
              dur={`${sr(i+100)*3+2}s`} repeatCount="indefinite"/>
          </text>;
        })}
      </svg>
    );

    case 'grid': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#0f172a"/>
        {Array.from({length:20},(_,i)=><line key={`h${i}`} x1="0" y1={i*32} x2="400" y2={i*32} stroke="rgba(139,92,246,0.2)" strokeWidth="0.5"/>)}
        {Array.from({length:14},(_,i)=><line key={`v${i}`} x1={i*32} y1="0" x2={i*32} y2="600" stroke="rgba(139,92,246,0.2)" strokeWidth="0.5"/>)}
        {Array.from({length:5},(_,i)=>(
          <circle key={i} cx={(i+1)*66} cy={300} r={sr(i)*40+10} fill="none" stroke="rgba(139,92,246,0.15)" strokeWidth="1">
            <animate attributeName="r" values={`${sr(i)*40+10};${sr(i)*40+30};${sr(i)*40+10}`} dur={`${2+i}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>
    );

    case 'polkadot': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#fdf2f8"/>
        {Array.from({length:8},(_,row)=>Array.from({length:6},(_,col)=>{
          const colors=['#ec4899','#8b5cf6','#06b6d4','#f59e0b','#10b981'];
          return <circle key={`${row}-${col}`} cx={col*70+35+(row%2)*35} cy={row*80+40} r={sr(row*6+col)*8+6}
            fill={colors[(row*6+col)%colors.length]} opacity="0.7"/>;
        }))}
      </svg>
    );

    case 'bubbles': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#e0f2fe"/>
        {Array.from({length:15},(_,i)=>{
          const cx=sr(i)*360+20, cy=sr(i+15)*560+20, r=sr(i+30)*30+10;
          return <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.6)" strokeWidth="1">
              <animate attributeName="cy" values={`${cy};${cy-40};${cy}`} dur={`${sr(i+45)*4+3}s`} repeatCount="indefinite"/>
            </circle>
            <circle cx={cx-r*0.3} cy={cy-r*0.3} r={r*0.15} fill="rgba(255,255,255,0.7)"/>
          </g>;
        })}
      </svg>
    );

    case 'flowers': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#fdf4ff"/>
        {Array.from({length:12},(_,i)=>{
          const cx=sr(i)*380+10, cy=sr(i+12)*580+10, s=sr(i+24)*20+10;
          const colors=['#ec4899','#a855f7','#f43f5e','#8b5cf6'];
          return <g key={i} transform={`translate(${cx},${cy})`}>
            {[0,60,120,180,240,300].map((a,j)=>(
              <ellipse key={j} cx={Math.cos(a*Math.PI/180)*s} cy={Math.sin(a*Math.PI/180)*s}
                rx={s*0.5} ry={s*0.25} fill={colors[i%4]} opacity="0.6"
                transform={`rotate(${a})`}/>
            ))}
            <circle cx="0" cy="0" r={s*0.3} fill="#fbbf24"/>
          </g>;
        })}
      </svg>
    );

    case 'triangles': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#1e1b4b"/>
        {Array.from({length:15},(_,i)=>{
          const cx=sr(i)*360+20, cy=sr(i+15)*560+20, s=sr(i+30)*40+15;
          const colors=['#8b5cf6','#ec4899','#06b6d4','#f59e0b','#10b981'];
          const pts=`${cx},${cy-s} ${cx-s*0.866},${cy+s*0.5} ${cx+s*0.866},${cy+s*0.5}`;
          return <polygon key={i} points={pts} fill={colors[i%5]} opacity="0.6">
            <animateTransform attributeName="transform" type="rotate" values={`0 ${cx} ${cy};360 ${cx} ${cy}`}
              dur={`${sr(i+45)*8+4}s`} repeatCount="indefinite"/>
          </polygon>;
        })}
      </svg>
    );

    case 'circuit': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#0f1923"/>
        {Array.from({length:8},(_,i)=>{
          const x=sr(i)*320+40, y=sr(i+8)*520+40;
          return <g key={i}>
            <line x1={x} y1={y} x2={x+sr(i+16)*100} y2={y} stroke="#00ff88" strokeWidth="1" opacity="0.4"/>
            <line x1={x+sr(i+16)*100} y1={y} x2={x+sr(i+16)*100} y2={y+sr(i+24)*80} stroke="#00ff88" strokeWidth="1" opacity="0.4"/>
            <circle cx={x} cy={y} r="4" fill="#00ff88" opacity="0.8">
              <animate attributeName="opacity" values="0.8;0.2;0.8" dur={`${sr(i+32)*2+1}s`} repeatCount="indefinite"/>
            </circle>
          </g>;
        })}
      </svg>
    );

    case 'clouds': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7dd3fc"/><stop offset="100%" stopColor="#bae6fd"/></linearGradient></defs>
        <rect width="400" height="600" fill="url(#sky)"/>
        {[[60,100,80],[200,150,100],[120,220,70],[300,80,90],[50,350,60],[320,300,75]].map(([x,y,r],i)=>(
          <g key={i} opacity="0.9">
            <circle cx={x} cy={y} r={r*0.6} fill="white"/>
            <circle cx={x+r*0.4} cy={y+r*0.1} r={r*0.5} fill="white"/>
            <circle cx={x-r*0.3} cy={y+r*0.15} r={r*0.45} fill="white"/>
            <ellipse cx={x+r*0.1} cy={y+r*0.25} rx={r*0.7} ry={r*0.3} fill="white"/>
            <animateTransform attributeName="transform" type="translate" values={`0,0;${r*0.3},0;0,0`}
              dur={`${4+i}s`} repeatCount="indefinite"/>
          </g>
        ))}
        <circle cx="340" cy="60" r="35" fill="#fbbf24" opacity="0.9">
          <animate attributeName="r" values="35;38;35" dur="4s" repeatCount="indefinite"/>
        </circle>
      </svg>
    );

    case 'snow': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#e0f2fe"/>
        {Array.from({length:30},(_,i)=>{
          const x=sr(i)*380+10, size=sr(i+30)*12+4;
          return <text key={i} x={x} y={sr(i+60)*-100} fontSize={size} textAnchor="middle" fill="rgba(186,230,253,0.9)">❄
            <animate attributeName="y" values={`${sr(i+60)*-100};620`} dur={`${sr(i+90)*4+3}s`} repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0;1;1;0" dur={`${sr(i+90)*4+3}s`} repeatCount="indefinite"/>
          </text>;
        })}
      </svg>
    );

    case 'sparkles': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#1e1b4b"/>
        {Array.from({length:20},(_,i)=>{
          const cx=sr(i)*360+20, cy=sr(i+20)*560+20, s=sr(i+40)*16+6;
          const colors=['#fbbf24','#f59e0b','#fcd34d','#fff'];
          return <g key={i}>
            <line x1={cx-s} y1={cy} x2={cx+s} y2={cy} stroke={colors[i%4]} strokeWidth="2" opacity="0.8">
              <animate attributeName="opacity" values="0.8;0.2;0.8" dur={`${sr(i+60)*2+1}s`} repeatCount="indefinite"/>
            </line>
            <line x1={cx} y1={cy-s} x2={cx} y2={cy+s} stroke={colors[i%4]} strokeWidth="2" opacity="0.8">
              <animate attributeName="opacity" values="0.2;0.8;0.2" dur={`${sr(i+60)*2+1}s`} repeatCount="indefinite"/>
            </line>
          </g>;
        })}
      </svg>
    );

    case 'doodle': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#fef9c3"/>
        {[
          'M 50 80 Q 80 50 110 80 Q 80 110 50 80',
          'M 300 150 L 320 120 L 340 150 Z',
          'M 150 400 m -30 0 a 30 30 0 1 0 60 0 a 30 30 0 1 0 -60 0',
          'M 250 300 Q 280 270 310 300 Q 280 330 250 300',
          'M 80 500 L 60 480 M 80 500 L 100 480 M 80 500 L 80 470',
          'M 350 450 Q 380 420 360 390 Q 340 360 350 330',
        ].map((d,i)=>(
          <path key={i} d={d} fill="none" stroke={['#ec4899','#8b5cf6','#f59e0b','#10b981','#06b6d4','#ef4444'][i]}
            strokeWidth="2.5" strokeLinecap="round" opacity="0.7"/>
        ))}
        {Array.from({length:15},(_,i)=>(
          <circle key={i} cx={sr(i)*360+20} cy={sr(i+15)*560+20} r={sr(i+30)*5+2}
            fill={['#ec4899','#8b5cf6','#f59e0b'][i%3]} opacity="0.4"/>
        ))}
      </svg>
    );

    case 'aurora': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="a1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#06b6d4" stopOpacity="0.6"/><stop offset="100%" stopColor="#8b5cf6" stopOpacity="0"/></linearGradient>
          <linearGradient id="a2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ec4899" stopOpacity="0.5"/><stop offset="100%" stopColor="#6366f1" stopOpacity="0"/></linearGradient>
        </defs>
        <rect width="400" height="600" fill="#0d1117"/>
        <path d="M0,200 Q100,100 200,180 Q300,260 400,150 L400,0 L0,0 Z" fill="url(#a1)">
          <animate attributeName="d" values="M0,200 Q100,100 200,180 Q300,260 400,150 L400,0 L0,0 Z;M0,180 Q100,140 200,160 Q300,180 400,130 L400,0 L0,0 Z;M0,200 Q100,100 200,180 Q300,260 400,150 L400,0 L0,0 Z" dur="6s" repeatCount="indefinite"/>
        </path>
        <path d="M0,300 Q100,200 200,280 Q300,360 400,250 L400,600 L0,600 Z" fill="url(#a2)">
          <animate attributeName="d" values="M0,300 Q100,200 200,280 Q300,360 400,250 L400,600 L0,600 Z;M0,320 Q100,240 200,300 Q300,340 400,270 L400,600 L0,600 Z;M0,300 Q100,200 200,280 Q300,360 400,250 L400,600 L0,600 Z" dur="8s" repeatCount="indefinite"/>
        </path>
      </svg>
    );

    case 'neon': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#0a0014"/>
        {[
          {x1:0,y1:0,x2:400,y2:600,c:'#ff00ff'},{x1:400,y1:0,x2:0,y2:600,c:'#00ffff'},
          {x1:200,y1:0,x2:200,y2:600,c:'#ff0080'},{x1:0,y1:300,x2:400,y2:300,c:'#8000ff'},
        ].map((l,i)=>(
          <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.c} strokeWidth="1" opacity="0.3">
            <animate attributeName="opacity" values="0.3;0.1;0.3" dur={`${2+i}s`} repeatCount="indefinite"/>
          </line>
        ))}
        {[[80,150,60,'#ff00ff'],[300,100,45,'#00ffff'],[200,350,70,'#ff0080'],[100,450,40,'#8000ff'],[320,500,55,'#00ff88']].map(([cx,cy,r,c],i)=>(
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={c as string} strokeWidth="2" opacity="0.6">
            <animate attributeName="opacity" values="0.6;0.2;0.6" dur={`${1.5+i*0.5}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>
    );

    case 'galaxy': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs><radialGradient id="gal"><stop offset="0%" stopColor="#1e1b4b"/><stop offset="60%" stopColor="#0d0221"/><stop offset="100%" stopColor="#000"/></radialGradient></defs>
        <rect width="400" height="600" fill="url(#gal)"/>
        {Array.from({length:100},(_,i)=>(
          <circle key={i} cx={sr(i)*400} cy={sr(i+100)*600} r={sr(i+200)*1.2+0.2}
            fill={['white','#a78bfa','#93c5fd','#fbcfe8'][i%4]} opacity={sr(i+300)*0.7+0.2}/>
        ))}
        <ellipse cx="200" cy="300" rx="180" ry="60" fill="none" stroke="rgba(139,92,246,0.2)" strokeWidth="40">
          <animate attributeName="rx" values="180;200;180" dur="6s" repeatCount="indefinite"/>
        </ellipse>
        <circle cx="200" cy="300" r="20" fill="rgba(253,224,71,0.4)">
          <animate attributeName="r" values="20;25;20" dur="3s" repeatCount="indefinite"/>
        </circle>
      </svg>
    );

    case 'sunset': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9"/>
            <stop offset="40%" stopColor="#f97316"/>
            <stop offset="70%" stopColor="#ef4444"/>
            <stop offset="100%" stopColor="#7c3aed"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#sun)"/>
        <circle cx="200" cy="350" r="80" fill="#fbbf24" opacity="0.9">
          <animate attributeName="r" values="80;85;80" dur="4s" repeatCount="indefinite"/>
        </circle>
        {[1,2,3,4].map(i=>(
          <rect key={i} x="0" y={350+i*30} width="400" height="8" fill="rgba(0,0,0,0.1)" rx="4"/>
        ))}
      </svg>
    );

    case 'sunset': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9"/>
            <stop offset="40%" stopColor="#f97316"/>
            <stop offset="70%" stopColor="#ef4444"/>
            <stop offset="100%" stopColor="#7c3aed"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#sun)"/>
        <circle cx="200" cy="350" r="80" fill="#fbbf24" opacity="0.9">
          <animate attributeName="r" values="80;85;80" dur="4s" repeatCount="indefinite"/>
        </circle>
        {[1,2,3,4].map(i=>(
          <rect key={i} x="0" y={350+i*30} width="400" height="8" fill="rgba(0,0,0,0.1)" rx="4"/>
        ))}
      </svg>
    );

    case 'paper': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="600" fill="#fdf8f0"/>
        {/* Soft paper texture lines */}
        {Array.from({length:30},(_,i)=>(
          <line key={i} x1="0" y1={i*20} x2="400" y2={i*20+sr(i)*4-2}
            stroke="#e8ddd0" strokeWidth="0.5" opacity="0.6"/>
        ))}
        {/* Margin line */}
        <line x1="60" y1="0" x2="62" y2="600" stroke="#f4a4a4" strokeWidth="1.5" opacity="0.4"/>
        {/* Hole punches */}
        {[80,200,320,440,560].map((y,i)=>(
          <circle key={i} cx="20" cy={y} r="8" fill="none" stroke="#d0c0b0" strokeWidth="1.5" opacity="0.5"/>
        ))}
        {/* Faint ruled pattern */}
        {Array.from({length:10},(_,i)=>(
          <line key={`d${i}`} x1={sr(i)*380+10} y1="0" x2={sr(i+10)*380+10} y2="600"
            stroke="#e0d4c4" strokeWidth="0.3" opacity="0.3"/>
        ))}
      </svg>
    );

    case 'retro_grid': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a001a"/>
            <stop offset="60%" stopColor="#1a004a"/>
            <stop offset="100%" stopColor="#4a0080"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#rg)"/>
        {/* Perspective grid */}
        {Array.from({length:12},(_,i)=>{
          const t=i/11; const x=t*400;
          return <line key={`v${i}`} x1={x} y1={300} x2={200+(x-200)*0.2} y2={600}
            stroke="#ff00ff" strokeWidth="0.8" opacity={0.3+t*0.2}/>;
        })}
        {Array.from({length:8},(_,i)=>{
          const y=300+i*44;
          const spread=i*30;
          return <line key={`h${i}`} x1={-spread} y1={y} x2={400+spread} y2={y}
            stroke="#ff00ff" strokeWidth="0.8" opacity={0.15+i*0.05}/>;
        })}
        {/* Sun/moon */}
        <circle cx="200" cy="220" r="60" fill="none">
          {[0,1,2,3,4].map(i=>(
            <rect key={i} x={140} y={220-58+i*24} width="120" height="12"
              fill="#ff00ff" opacity="0.9"/>
          ))}
        </circle>
        <circle cx="200" cy="220" r="60" fill="#ff6ec7" opacity="0.7">
          <animate attributeName="opacity" values="0.7;0.5;0.7" dur="3s" repeatCount="indefinite"/>
        </circle>
        {/* Stars */}
        {Array.from({length:20},(_,i)=>(
          <circle key={i} cx={sr(i)*400} cy={sr(i+20)*280} r={sr(i+40)*1.5+0.5}
            fill="white" opacity={sr(i+60)*0.8+0.2}>
            <animate attributeName="opacity" values={`${sr(i+60)*0.8+0.2};0.1;${sr(i+60)*0.8+0.2}`}
              dur={`${sr(i+80)*2+1}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>
    );

    case 'watercolor': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="blur1"><feGaussianBlur stdDeviation="18"/></filter>
          <filter id="blur2"><feGaussianBlur stdDeviation="28"/></filter>
        </defs>
        <rect width="400" height="600" fill="#fdf6f0"/>
        {/* Large watercolor blobs */}
        {[
          {cx:80,cy:120,rx:120,ry:90,c:'#f9a8d4',op:0.35},
          {cx:320,cy:80,rx:100,ry:110,c:'#93c5fd',op:0.3},
          {cx:200,cy:300,rx:160,ry:120,c:'#a5f3fc',op:0.25},
          {cx:50,cy:450,rx:110,ry:100,c:'#c4b5fd',op:0.3},
          {cx:360,cy:420,rx:120,ry:90,c:'#fde68a',op:0.35},
          {cx:150,cy:550,rx:100,ry:80,c:'#86efac',op:0.3},
        ].map((b,i)=>(
          <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry}
            fill={b.c} opacity={b.op} filter="url(#blur2)"/>
        ))}
        {/* Small accent blobs */}
        {[
          {cx:250,cy:180,r:50,c:'#f0abfc'},
          {cx:130,cy:330,r:40,c:'#67e8f9'},
          {cx:300,cy:500,r:55,c:'#fca5a5'},
        ].map((b,i)=>(
          <circle key={i} cx={b.cx} cy={b.cy} r={b.r}
            fill={b.c} opacity="0.4" filter="url(#blur1)"/>
        ))}
      </svg>
    );

    case 'stardust': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="sd">
            <stop offset="0%" stopColor="#1a0533"/>
            <stop offset="50%" stopColor="#0d0221"/>
            <stop offset="100%" stopColor="#000010"/>
          </radialGradient>
        </defs>
        <rect width="400" height="600" fill="url(#sd)"/>
        {/* Fine star field */}
        {Array.from({length:120},(_,i)=>(
          <circle key={i} cx={sr(i)*400} cy={sr(i+120)*600} r={sr(i+240)*0.9+0.2}
            fill={['white','#e9d5ff','#bfdbfe','#fce7f3'][i%4]}
            opacity={sr(i+360)*0.7+0.15}>
            <animate attributeName="opacity"
              values={`${sr(i+360)*0.7+0.15};${sr(i+480)*0.2+0.05};${sr(i+360)*0.7+0.15}`}
              dur={`${sr(i+600)*4+2}s`} repeatCount="indefinite"/>
          </circle>
        ))}
        {/* Nebula wisps */}
        {[
          {cx:100,cy:150,rx:80,ry:40,c:'#7c3aed',a:0.12},
          {cx:300,cy:250,rx:100,ry:50,c:'#db2777',a:0.1},
          {cx:180,cy:420,rx:120,ry:60,c:'#0891b2',a:0.1},
        ].map((n,i)=>(
          <ellipse key={i} cx={n.cx} cy={n.cy} rx={n.rx} ry={n.ry}
            fill={n.c} opacity={n.a} style={{filter:'blur(20px)'}}>
            <animate attributeName="opacity" values={`${n.a};${n.a*0.5};${n.a}`}
              dur={`${5+i*2}s`} repeatCount="indefinite"/>
          </ellipse>
        ))}
        {/* Shooting stars */}
        {[0,1,2].map(i=>(
          <line key={i} x1={sr(i+10)*200+50} y1={sr(i+13)*150+20}
            x2={sr(i+10)*200+150} y2={sr(i+13)*150+80}
            stroke="white" strokeWidth="1" opacity="0">
            <animate attributeName="opacity" values="0;0.8;0" dur={`${4+i*3}s`}
              begin={`${i*2}s`} repeatCount="indefinite"/>
          </line>
        ))}
      </svg>
    );

    case 'blossom': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bl">
            <stop offset="0%" stopColor="#fff0f6"/>
            <stop offset="100%" stopColor="#fce7f3"/>
          </radialGradient>
        </defs>
        <rect width="400" height="600" fill="url(#bl)"/>
        {/* Branch */}
        <path d="M-10,600 Q80,400 150,300 Q200,230 180,100" fill="none" stroke="#c8a0a8" strokeWidth="3" opacity="0.5"/>
        <path d="M150,300 Q220,250 280,220" fill="none" stroke="#c8a0a8" strokeWidth="2" opacity="0.4"/>
        <path d="M180,100 Q230,80 260,120" fill="none" stroke="#c8a0a8" strokeWidth="1.5" opacity="0.4"/>
        {/* Cherry blossoms */}
        {Array.from({length:18},(_,i)=>{
          const cx=sr(i)*360+20, cy=sr(i+18)*560+20;
          const s=sr(i+36)*14+8;
          const colors=['#ffb3c6','#ff85a1','#ffc8d5','#ff4d8d','#ffd6e0'];
          return <g key={i} transform={`translate(${cx},${cy})`}>
            {[0,72,144,216,288].map((a,j)=>(
              <ellipse key={j}
                cx={Math.cos(a*Math.PI/180)*s*0.6}
                cy={Math.sin(a*Math.PI/180)*s*0.6}
                rx={s*0.45} ry={s*0.28}
                fill={colors[i%5]} opacity={0.7+sr(i+j)*0.3}
                transform={`rotate(${a+90})`}/>
            ))}
            <circle cx="0" cy="0" r={s*0.18} fill="#ffe066"/>
            <animate attributeName="opacity" values="0;1;1;0"
              dur={`${sr(i+54)*4+4}s`} begin={`${sr(i+72)*3}s`} repeatCount="indefinite"/>
          </g>;
        })}
        {/* Falling petals */}
        {Array.from({length:10},(_,i)=>(
          <ellipse key={i} cx={sr(i+90)*380+10} cy={sr(i+100)*-100}
            rx="5" ry="3" fill="#ffb3c6" opacity="0.7"
            transform={`rotate(${sr(i+110)*60})`}>
            <animate attributeName="cy" values={`${sr(i+100)*-100};620`}
              dur={`${sr(i+120)*5+4}s`} repeatCount="indefinite"/>
            <animate attributeName="cx" values={`${sr(i+90)*380+10};${sr(i+90)*380+10+sr(i+130)*60-30}`}
              dur={`${sr(i+120)*5+4}s`} repeatCount="indefinite"/>
          </ellipse>
        ))}
      </svg>
    );

    case 'lace': return (
      <svg style={base} viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="lacePat" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="12" fill="none" stroke="#d4b8d0" strokeWidth="0.8" opacity="0.5"/>
            <circle cx="20" cy="20" r="6" fill="none" stroke="#d4b8d0" strokeWidth="0.5" opacity="0.4"/>
            <circle cx="20" cy="20" r="2" fill="#d4b8d0" opacity="0.4"/>
            <line x1="0" y1="20" x2="8" y2="20" stroke="#d4b8d0" strokeWidth="0.5" opacity="0.4"/>
            <line x1="32" y1="20" x2="40" y2="20" stroke="#d4b8d0" strokeWidth="0.5" opacity="0.4"/>
            <line x1="20" y1="0" x2="20" y2="8" stroke="#d4b8d0" strokeWidth="0.5" opacity="0.4"/>
            <line x1="20" y1="32" x2="20" y2="40" stroke="#d4b8d0" strokeWidth="0.5" opacity="0.4"/>
            <line x1="0" y1="0" x2="40" y2="40" stroke="#d4b8d0" strokeWidth="0.3" opacity="0.2"/>
            <line x1="40" y1="0" x2="0" y2="40" stroke="#d4b8d0" strokeWidth="0.3" opacity="0.2"/>
            <circle cx="0" cy="0" r="2.5" fill="none" stroke="#d4b8d0" strokeWidth="0.6" opacity="0.4"/>
            <circle cx="40" cy="0" r="2.5" fill="none" stroke="#d4b8d0" strokeWidth="0.6" opacity="0.4"/>
            <circle cx="0" cy="40" r="2.5" fill="none" stroke="#d4b8d0" strokeWidth="0.6" opacity="0.4"/>
            <circle cx="40" cy="40" r="2.5" fill="none" stroke="#d4b8d0" strokeWidth="0.6" opacity="0.4"/>
          </pattern>
        </defs>
        <rect width="400" height="600" fill="#fdf8fc"/>
        <rect width="400" height="600" fill="url(#lacePat)"/>
        {/* Border lace */}
        <rect x="10" y="10" width="380" height="580" rx="4" fill="none"
          stroke="#c9a0c0" strokeWidth="1.5" strokeDasharray="4,4" opacity="0.5"/>
        <rect x="20" y="20" width="360" height="560" rx="2" fill="none"
          stroke="#d4b8d0" strokeWidth="0.8" opacity="0.4"/>
        {/* Corner roses */}
        {[[30,30],[370,30],[30,570],[370,570]].map(([x,y],i)=>(
          <g key={i} transform={`translate(${x},${y})`}>
            {[0,60,120,180,240,300].map((a,j)=>(
              <ellipse key={j}
                cx={Math.cos(a*Math.PI/180)*8}
                cy={Math.sin(a*Math.PI/180)*8}
                rx="5" ry="3" fill="#e879a8" opacity="0.5"
                transform={`rotate(${a+90})`}/>
            ))}
            <circle cx="0" cy="0" r="3" fill="#fbbf24" opacity="0.6"/>
          </g>
        ))}
      </svg>
    );

    default: return null;
  }
}
