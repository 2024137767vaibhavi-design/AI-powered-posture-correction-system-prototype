const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const exerciseText = document.getElementById("exercise");
const elbowText = document.getElementById("elbow");
const kneeText = document.getElementById("knee");
const warningText = document.getElementById("warning");

canvas.width = 640;
canvas.height = 480;

function angle(a,b,c){
 const ab={x:a.x-b.x,y:a.y-b.y};
 const cb={x:c.x-b.x,y:c.y-b.y};
 const dot=ab.x*cb.x+ab.y*cb.y;
 const mag1=Math.hypot(ab.x,ab.y);
 const mag2=Math.hypot(cb.x,cb.y);
 return Math.acos(dot/(mag1*mag2))*180/Math.PI;
}

const pose = new Pose({
 locateFile: file =>
 `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
});

pose.setOptions({
 modelComplexity:1,
 smoothLandmarks:true,
 minDetectionConfidence:0.5,
 minTrackingConfidence:0.5
});

pose.onResults(results=>{
 ctx.clearRect(0,0,640,480);
 ctx.drawImage(results.image,0,0,640,480);

 if(!results.poseLandmarks) return;

 drawConnectors(ctx,results.poseLandmarks,POSE_CONNECTIONS,
 {color:"#38bdf8", lineWidth:3});
 drawLandmarks(ctx,results.poseLandmarks,
 {color:"#facc15", radius:4});

 let s=results.poseLandmarks[11];
 let e=results.poseLandmarks[13];
 let w=results.poseLandmarks[15];
 let h=results.poseLandmarks[23];
 let k=results.poseLandmarks[25];
 let a=results.poseLandmarks[27];

 let elbow=angle(s,e,w);
 let knee=angle(h,k,a);

 elbowText.innerText = elbow.toFixed(0)+"°";
 kneeText.innerText = knee.toFixed(0)+"°";

 let exercise="Unknown";
 let warn="Good Form";
 warningText.style.color="#00ff99";

 if(elbow < 140){
   exercise="Push-Up";
   if(elbow > 160){
     warn="Bend your arms more";
     warningText.style.color="#ff4b4b";
   }
 }

 if(knee < 140){
   exercise="Squat";
   if(knee < 70){
     warn="Too Deep Squat";
     warningText.style.color="#ff4b4b";
   }
 }

 exerciseText.innerText = exercise;
 warningText.innerText = warn;
});

const camera = new Camera(video,{
 onFrame: async()=>{
  await pose.send({image:video});
 },
 width:640,
 height:480
});
camera.start();
