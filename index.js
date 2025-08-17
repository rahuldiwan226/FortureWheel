// Create PixiJS app
let app = new PIXI.Application({
    width: 600,
    height: 600,
    backgroundColor: 0xffffff
});
document.body.appendChild(app.view);
globalThis.__PIXI_APP__ = app;

let wheel = new PIXI.Graphics();

// Draw 36 slices and labels
const numSlices = 36;
const radius = 200;
const labelRadius = 160;
for (let i = 0; i < numSlices; i++) {
    let startAngle = (i * 360) / numSlices;
    let endAngle = ((i + 1) * 360) / numSlices;

    wheel.beginFill(i % 2 === 0 ? 0x3498db : 0x2980b9);
    wheel.moveTo(0, 0);
    wheel.arc(0, 0, radius, (startAngle * Math.PI) / 180, (endAngle * Math.PI) / 180);
    wheel.lineTo(0, 0);
    wheel.endFill();

    // Labels
    let labelAngle = startAngle + (endAngle - startAngle) / 2;
    let labelX = Math.cos((labelAngle * Math.PI) / 180) * labelRadius;
    let labelY = Math.sin((labelAngle * Math.PI) / 180) * labelRadius;
    let label = new PIXI.Text(i.toString(), {
        fontFamily: 'Arial',
        fontSize: 18,
        fill: 0xffffff,
        align: 'center',
        fontWeight: 'bold'
    });
    label.anchor.set(0.5);
    label.x = labelX;
    label.y = labelY;
    wheel.addChild(label);
}
wheel.x = app.screen.width / 2;
wheel.y = app.screen.height / 2;
app.stage.addChild(wheel);

// ---- Wheel parameters (in degrees) ----
const rotationSpeed = 200;   // degrees per second
const stopOvershoot = 90;    // degrees
const targetNumber = 15;
const anglePerSlice = 360 / numSlices; 
const targetAngle = targetNumber * anglePerSlice;  // 15 * 10 = 150°

let startTime = Date.now();
let isStopping = false;
let stopCalled = false;

app.ticker.add(() => {
    let elapsed = (Date.now() - startTime) / 1000;
    if (!isStopping) {
        wheel.rotation += (rotationSpeed / 60) * (Math.PI / 180); // convert each frame step
    }
    if (!stopCalled && elapsed >= 3.9) {
        stopCalled = true;
        callStop();
    }
});

function callStop() {
    isStopping = true;

    // Current position in degrees
    let currentRotation = (wheel.rotation * 180) / Math.PI % 360;

    // Final stop position = current + overshoot
    let finalStop = (currentRotation + stopOvershoot) % 360;

    // Difference needed to reach target slice
    let adjust = targetAngle - finalStop;

    // Normalize [-180, 180]
    if (adjust < -180) adjust += 360;
    if (adjust > 180) adjust -= 360;

    let targetRotationDeg = currentRotation + stopOvershoot + adjust;

    let duration = 60; 
    let frame = 0;
    app.ticker.add(function stopAnim() {
        if (frame < duration) {
            let currentDeg = (wheel.rotation * 180) / Math.PI;
            currentDeg += (targetRotationDeg - currentDeg) / (duration - frame);
            wheel.rotation = (currentDeg * Math.PI) / 180;
            frame++;
        } else {
            wheel.rotation = (targetRotationDeg * Math.PI) / 180;
            app.ticker.remove(stopAnim);
        }
    });
}

// Pointer
this.pointer = new PIXI.Graphics();
this.pointer.beginFill(0xff0000);
this.pointer.moveTo(app.view.width / 2, 70);
this.pointer.lineTo(app.view.width / 2 - 20, 30);
this.pointer.lineTo(app.view.width / 2 + 20, 30);
this.pointer.lineTo(app.view.width / 2, 70);
this.pointer.endFill();
app.stage.addChild(this.pointer);

this.pointer.x = 212;
this.pointer.y = -88;
this.pointer.rotation = 40 * Math.PI / 180; 
