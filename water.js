// A thin gauze with elongated folds and a stitched selvedge. Cache each panel
// once, then gather it with a transform while the pointer is moving.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function curtain(canvas, side) {
  const w = canvas.width = 670, h = canvas.height = 1320;
  const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(w,h);
  const {sin,cos,PI,pow} = Math;
  for(let y=0;y<h;y++){
    const t=y/h;
    const edge = w*(.94 - .52*pow(sin(t*2.23),1.56) + .023*sin(9*t+side));
    for(let x=0;x<=edge;x++){
      const u=x/edge, hem=edge-x;
      const bend= (1-u)*(.6*sin(t*6+side+u*8)+.55*sin(3*t+u*11));
      const a= u*31.4 + bend + .55*sin(u*17+t*3+side)+.2*cos(t*5+u*26);
      const fold=.48*sin(a)+.18*sin(2.11*a+t*2)+.11*sin(3.55*a+1.4)+.13*cos(1.41*a);
      const seam=hem<3||Math.abs(hem-10)<1.1||Math.abs(hem-14)<.9;
      const shimmer = 5*sin(a*11)+2*sin(u*813)+2*sin(y*2.5)+(Math.random()-.5)*13;
      const shade=fold*54+shimmer+(hem<15?15:0)-9*sin(t*PI);
      const i=(y*w+x)*4;
      pixels.data[i]=seam?255:208+shade*1.46;
      pixels.data[i+1]=seam?255:225+shade;
      pixels.data[i+2]=seam?255:240+shade*.55;
      pixels.data[i+3]=seam?232:160+65*Math.abs(fold)+24*cos(a*1.9)+23*(1-u);
    }
  }
  ctx.putImageData(pixels,0,0);
}
document.querySelectorAll('.fabric canvas').forEach(curtain);

const pond=document.querySelector('#pond');
const lights=document.querySelector('#lights');
for(let i=0;i<78;i++){
  const mote=document.createElement('i');
  mote.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;--size:'+
    (i<13?9+Math.random()*15:1+Math.random()*3)+'px;animation-delay:-'+Math.random()*14+'s';
  if(i<13)mote.className='star';
  lights.append(mote);
}

// Refract the same painting through a low-amplitude current and up to six
// expanding waves. All lengths use screen height so circles stay round.
function makePond(){
  const canvas=document.querySelector('#water');
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
  if(!gl)return null;
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){uv=.5+.5*p*vec2(1.,-1.);gl_Position=vec4(p,0.,1.);}');
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D art;
    uniform float aspect, time;
    uniform vec3 wave[6];
    void main(){
      vec2 ratio=vec2(aspect,1.);
      vec2 fit=min(vec2(1.),vec2(aspect/1.5,1.5/aspect));
      vec2 p=uv*ratio;
      vec2 q=.0023*vec2(sin(p.y*19.+time*.57+sin(p.x*17.)),cos(p.x*20.+time*.43+p.y*9.));
      float glow=0.;
      for(int i=0;i<6;i++){
        float age=time-wave[i].z;
        if(age>=0. && age<2.4){
          vec2 d=p-wave[i].xy*ratio;
          float r=length(d);
          float phase=r-.225*age;
          float strength=exp(-abs(phase)*24.-age*1.3)*smoothstep(.0,.03,r);
          q+=d/max(.001,r)*sin(phase*255.)*strength*.048;
          glow+=strength*cos(phase*255.)*.56;
        }
      }
      vec3 c=texture2D(art,.5+(uv-.5+q/ratio)*fit*.99).rgb;
      c=mix(c*vec3(.88,.98,1.08),vec3(.78,.88,.98),.18);
      gl_FragColor=vec4(c+glow,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const uniform=name=>gl.getUniformLocation(program,name);
  const waves=new Float32Array(18).fill(-10);
  const wave=uniform('wave[0]'), time=uniform('time'), aspect=uniform('aspect');
  const art=new Image();
  let index=0, last=-100, frame;
  function paint(now){
    if(!motion.matches) frame=requestAnimationFrame(paint);
    if(now-last<32)return;
    gl.uniform1f(time,motion.matches?0:now/1000);
    gl.uniform3fv(wave,waves);
    gl.drawArrays(gl.TRIANGLES,0,3);
    last=now;
  }
  function resize(){
    const scale=Math.min(1.5,devicePixelRatio,1820/Math.max(pond.clientWidth,pond.clientHeight));
    canvas.width=pond.clientWidth*scale;
    canvas.height=pond.clientHeight*scale;
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(aspect,canvas.width/canvas.height);
    cancelAnimationFrame(frame);
    last=-100;
    paint(performance.now());
  }
  art.onload=()=>{
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
    new ResizeObserver(resize).observe(pond);
    motion.addEventListener('change',resize);
    resize();
  };
  art.src='tree-water.jpg';
  return (x,y)=>{
    waves.set([x/pond.clientWidth,y/pond.clientHeight,performance.now()/1000],index);
    index=(index+3)%18;
  };
}
let refract;
try{if(location.protocol!=='file:')refract=makePond()}catch(e){console.warn(e)}
if(!refract)document.querySelector('#water').remove();
function ripple(x,y){
  if(refract&&!motion.matches)refract(x,y);
  const ring=document.createElement('div');
  ring.className='ring';
  ring.style.left=x+'px';
  ring.style.top=y+'px';
  pond.append(ring);
  const size=motion.matches?1:6;
  ring.animate([{transform:'scale(0.65)',opacity:1},{transform:'scale('+size+')',opacity:0}],
    {duration:motion.matches?350:1650,easing:'ease-out'}).onfinish=()=>ring.remove();
}
