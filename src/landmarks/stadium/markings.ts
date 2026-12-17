// Measured in field coordinates (metres) against the university's spring
// orthophoto. Brushwork and lettering are drawn here at load time.
// https://gissvc.osu.edu/arcgis/rest/services/Imagery/OSU_Columbus_Leaf_Off_2026/MapServer
// https://news.osu.edu/new-ohio-stadium-turf-follows-traditional-lines
// https://www.wosu.org/sports/2022-08-26/safelite-becomes-sponsor-of-ohio-stadium-field
type Pen = CanvasRenderingContext2D
const white='#fbfbf4', gray='#b9b9b9', scarlet='#bc122a'
const yard=.9144, half=80*.3048, end=60*yard

// Cut corners and open counters keep yard numbers and the two end zones
// readable when foreshortened. Draw the two sides of a number separately
// so its yard line runs between them.
const octagon='M3 0H9L12 3V17L9 20H3L0 17V3Z M4 4V16H8V4Z'
const glyph:Record<string,string>={
  O:octagon,
  H:'M0 0H4V8H8V0H12V20H8V12H4V20H0Z',
  I:'M0 0H5V20H0Z',
  S:'M3 0H9L12 3V6H8V4H4V8H9L12 11V17L9 20H3L0 17V14H4V16H8V12H3L0 9V3Z',
  T:'M0 0H12V4H8V20H4V4H0Z',
  A:'M3 0H9L12 20H8L7.5 16H4.5L4 20H0Z M6 4L4.9 12H7.1Z',
  E:'M0 0H12V4H4V8H10V12H4V16H12V20H0Z',
  B:'M0 0H9L12 3V8L10 10L12 12V17L9 20H0Z M4 4V8H8V4Z M4 12V16H8V12Z',
  U:'M0 0H4V16H8V0H12V17L9 20H3L0 17Z',
  C:'M3 0H9L12 3V7H8V4H4V16H8V13H12V17L9 20H3L0 17V3Z',
  K:'M0 0H4V8L8 0H12L7.5 9.8L12 20H8L4 11V20H0Z',
  Y:'M0 0H4L6 8L8 0H12L8 13V20H4V13Z',
  0:octagon,
  1:'M1 4L5 0H9V16H12V20H0V16H5V5L1 8Z',
  2:'M3 0H9L12 3V8L4 16H12V20H0V14L8 6V4H4V7H0V3Z',
  3:'M3 0H9L12 3V8L10 10L12 12V17L9 20H3L0 17V14H4V16H8V12H5V8H8V4H4V6H0V3Z',
  4:'M6 0H10V11H12V15H10V20H6V15H0V11Z M6 5L3 11H6Z',
  5:'M0 0H12V4H4V8H9L12 11V17L9 20H3L0 17V14H4V16H8V12H0Z'
}

function blockText(p:Pen,word:string,x:number,z:number,w:number,h:number,edge=false){
  const advance=(c:string)=>c==='I'?7:c===' '?6:14
  const width=[...word].reduce((n,c)=>n+advance(c),-2)
  p.save()
  p.translate(x-w/2,z-h/2)
  p.scale(w/width,h/20)
  p.fillStyle=white
  p.strokeStyle='#7f858b'
  p.lineWidth=1.32
  for(const c of word){
    if(c!==' '){
      const path=new Path2D(glyph[c])
      if(edge)p.stroke(path)
      p.fill(path,'evenodd')
    }
    p.translate(advance(c),0)
  }
  p.restore()
}

function kickoff(p:Pen) {
  p.save()
  p.translate(0,-15*yard)
  p.fillStyle=gray
  p.beginPath()
  p.arc(0,0,.47,0,Math.PI*2)
  p.fill()
  p.fillStyle='#214e35'
  p.fillRect(-.025,0,.05,.39)
  for(let i=-2;i<=2;i++){
    p.save()
    p.rotate(.89*i)
    p.beginPath()
    p.ellipse(0,-.19,.076,.22,0,0,Math.PI*2)
    p.fill()
    p.restore()
  }
  p.restore()
}

function sponsors(p:Pen){
  // Both pairs face the press box. The north and south pairs swap sides.
  p.save()
  p.rotate(Math.PI/2)
  for(const side of [-1,1]){
    const x=side*25*yard
    p.save()
    p.translate(x,-side*11.66)
    p.scale(7.04/314,1.23/72)
    p.fillStyle=white
    p.textAlign='center'
    p.font='italic 900 100px Arial, sans-serif'
    p.fillText('Safelite',0,24,314)
    p.font='bold 42px Arial, sans-serif'
    p.fillText('F I E L D',76,69,128)
    p.restore()
    p.save()
    p.translate(x,side*11.45)
    p.scale(7.48/43,2.66/20)
    p.fillStyle='#356433'
    p.strokeStyle=white
    p.lineWidth=1.33
    const b=new Path2D('M-21 0H-8L-5 3V8L-7 10L-5 12V17L-8 20H-21Z M-15 4V8H-11V4Z M-15 12V16H-11V12Z')
    p.stroke(b)
    p.fill(b,'evenodd')
    p.fillStyle=white
    p.fill(new Path2D('M-6 0H3V20H-3V5H-6Z M8 0H18L21 3V7H15V5H11V15H15V13H13V9H21V17L18 20H8L5 17V3Z'))
    p.restore()
  }
  p.restore()
}

function midfield(p:Pen){
  p.save()
  p.rotate(Math.PI/2)
  function layer(w:number,h:number,r:number,color:string){
    p.fillStyle=color
    p.beginPath()
    p.moveTo(-w,-h+r)
    for(const [x,y] of [[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r]])p.lineTo(x,y)
    p.closePath()
    p.fill()
  }
  layer(3.58,4.49,1.44,gray)
  layer(3.37,4.28,1.31,'#212529')
  layer(3.23,4.14,1.24,white)
  layer(3.04,3.95,1.16,scarlet)
  layer(1.57,2.48,.58,white)
  layer(1.4,2.31,.49,'#212529')
  layer(1.26,2.17,.41,gray)
  layer(1.06,1.97,.32,'#488437')
  p.restore()
}

export function paintField(p:Pen){
  p.fillStyle='#838990'
  p.fillRect(-38,-67,76,134)
  p.fillStyle='#40683c'
  p.fillRect(-28.2,-58.15,56.4,116.3)
  p.fillStyle=gray
  p.fillRect(-half-1.26,-end-1.26,2*half+2.52,2*end+2.52)
  for(let i=-50;i<50;i+=5){
    p.fillStyle=i%10?'#4c8a39':'#447f34'
    p.fillRect(-half,i*yard,2*half,5*yard+.02)
  }
  for(let i=-50;i<=50;i++){
    const at=i*yard
    p.fillStyle=white
    if(i%5===0)p.fillRect(-half,at-.057,2*half,.114)
    for(const side of [-1,1]){
      if(i%5!==0){
        p.fillRect(side*6.1-.305,at-.057,.61,.114)
        p.fillRect(side*(half-.45)-.305,at-.057,.61,.114)
      }
      if(i%10!==0||Math.abs(i)===50)continue
      p.save()
      p.translate(side*17.06,at)
      p.rotate(-side*Math.PI/2)
      blockText(p,String(5-Math.abs(i)/10),-.91,0,1.18,1.86)
      blockText(p,'0',.91,0,1.18,1.86)
      if(i!==0){
        const d=-Math.sign(i)*side
        p.beginPath()
        p.moveTo(1.77*d,-.32)
        p.lineTo(2.55*d,0)
        p.lineTo(1.77*d,.32)
        p.fill()
      }
      p.restore()
    }
  }
  for(const north of [true,false]){
    p.save()
    if(!north)p.rotate(Math.PI)
    p.fillStyle=scarlet
    p.fillRect(-half,-end,half*2,10*yard-.08)
    blockText(p,north?'OHIO STATE':'BUCKEYES',0,-55*yard,north?32.25:29.65,6.45,true)
    // The end line carries the Buckeye helmet stripe between the uprights.
    for(const [width,color] of [[5.64,'#191a20'],[4.53,white],[2.17,scarlet]] as const){
      p.fillStyle=color
      p.fillRect(-width/2,-end-1.26,width,1.26)
    }
    p.fillStyle=white
    p.fillRect(half,-30*yard,1.86,60*yard)
    p.fillRect(32,-30*yard,.112,60*yard)
    for(const side of [-1,1])p.fillRect(half,side*30*yard-.056,7.73,.112)
    for(let i=-57;i<=57;i+=.75)p.fillRect(28.81,i,.089,.41)
    kickoff(p)
    p.restore()
  }
  sponsors(p)
  midfield(p)
}
