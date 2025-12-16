// Physical Ball Simulation Engine

class Ball {
    constructor(number, x, y, radius, mass) {
        this.number = number;
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = radius;
        this.mass = mass;
        this.color = this.generateColor();
        this.selected = false;
        this.opacity = 1;
    }

    generateColor() {
        const hue = (this.number * 137.508) % 360;
        return `hsl(${hue}, 70%, 60%)`;
    }

    applyForce(fx, fy) {
        this.vx += fx / this.mass;
        this.vy += fy / this.mass;
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.selected ? '#FFD700' : this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw number
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${this.radius * 0.8}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.number, this.x, this.y);
        ctx.restore();
    }
}

class PhysicsSimulator {
    constructor(canvas, config, physicsParams) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.config = config;
        this.physicsParams = physicsParams;
        this.balls = [];
        this.selectedBalls = [];
        this.running = false;
        this.animationFrame = null;
        this.time = 0;
        
        this.setupCanvas();
        this.createBalls();
    }

    setupCanvas() {
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = this.canvas.offsetHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    createBalls() {
        const pool = this.config.mainPool;
        const ballRadius = Math.min(this.width, this.height) * 0.03;
        
        // Calculate grid layout
        const cols = Math.ceil(Math.sqrt(pool));
        const rows = Math.ceil(pool / cols);
        const spacingX = this.width / (cols + 1);
        const spacingY = this.height / (rows + 1);

        for (let i = 1; i <= pool; i++) {
            const col = (i - 1) % cols;
            const row = Math.floor((i - 1) / cols);
            const x = spacingX * (col + 1);
            const y = spacingY * (row + 1);
            
            // Apply weight variation
            const weightVar = this.physicsParams.weightVariation / 100;
            const mass = PHYSICS_CONSTANTS.BALL_MASS * (1 + (Math.random() * 2 - 1) * weightVar);
            
            const ball = new Ball(i, x, y, ballRadius, mass);
            this.balls.push(ball);
        }
    }

    calculateAirDensity() {
        // Atmospheric pressure affects air density
        const pressure = this.physicsParams.pressure;
        const standardPressure = 1013.25;
        return PHYSICS_CONSTANTS.AIR_DENSITY * (pressure / standardPressure);
    }

    applyAirTurbulence(ball, dt) {
        const turbulence = this.physicsParams.turbulence / 100;
        const airDensity = this.calculateAirDensity();
        
        // Turbulent air forces (chaotic wind patterns)
        const turbulenceX = (Math.random() * 2 - 1) * turbulence * 500;
        const turbulenceY = (Math.random() * 2 - 1) * turbulence * 500;
        
        // Drag force: F = 0.5 * Cd * ρ * A * v²
        const area = Math.PI * ball.radius * ball.radius;
        const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        
        if (speed > 0) {
            const dragMagnitude = 0.5 * PHYSICS_CONSTANTS.DRAG_COEFFICIENT * 
                                 airDensity * area * speed * speed;
            const dragX = -(ball.vx / speed) * dragMagnitude;
            const dragY = -(ball.vy / speed) * dragMagnitude;
            
            ball.applyForce(dragX + turbulenceX, dragY + turbulenceY);
        } else {
            ball.applyForce(turbulenceX, turbulenceY);
        }
    }

    applyGravity(ball) {
        // Gravitational force considering atmospheric buoyancy
        const airDensity = this.calculateAirDensity();
        const volume = (4/3) * Math.PI * Math.pow(ball.radius / 100, 3);
        const buoyancy = airDensity * volume * PHYSICS_CONSTANTS.GRAVITY;
        const weight = ball.mass * PHYSICS_CONSTANTS.GRAVITY;
        
        const netForce = (weight - buoyancy) * 50; // Scale for visualization
        ball.applyForce(0, netForce);
    }

    checkBoundaryCollision(ball) {
        // Left/Right walls
        if (ball.x - ball.radius < 0) {
            ball.x = ball.radius;
            ball.vx *= -PHYSICS_CONSTANTS.RESTITUTION;
        } else if (ball.x + ball.radius > this.width) {
            ball.x = this.width - ball.radius;
            ball.vx *= -PHYSICS_CONSTANTS.RESTITUTION;
        }

        // Top/Bottom walls
        if (ball.y - ball.radius < 0) {
            ball.y = ball.radius;
            ball.vy *= -PHYSICS_CONSTANTS.RESTITUTION;
        } else if (ball.y + ball.radius > this.height) {
            ball.y = this.height - ball.radius;
            ball.vy *= -PHYSICS_CONSTANTS.RESTITUTION;
            
            // Apply friction on ground
            ball.vx *= (1 - PHYSICS_CONSTANTS.FRICTION);
        }
    }

    checkBallCollision(ball1, ball2) {
        const dx = ball2.x - ball1.x;
        const dy = ball2.y - ball1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDist = ball1.radius + ball2.radius;

        if (distance < minDist) {
            // Collision detected - elastic collision physics
            const angle = Math.atan2(dy, dx);
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);

            // Rotate velocities
            const vx1 = ball1.vx * cos + ball1.vy * sin;
            const vy1 = ball1.vy * cos - ball1.vx * sin;
            const vx2 = ball2.vx * cos + ball2.vy * sin;
            const vy2 = ball2.vy * cos - ball2.vx * sin;

            // Conservation of momentum
            const m1 = ball1.mass;
            const m2 = ball2.mass;
            const vx1Final = ((m1 - m2) * vx1 + 2 * m2 * vx2) / (m1 + m2);
            const vx2Final = ((m2 - m1) * vx2 + 2 * m1 * vx1) / (m1 + m2);

            // Rotate back
            ball1.vx = vx1Final * cos - vy1 * sin;
            ball1.vy = vy1 * cos + vx1Final * sin;
            ball2.vx = vx2Final * cos - vy2 * sin;
            ball2.vy = vy2 * cos + vx2Final * sin;

            // Separate balls to prevent overlap
            const overlap = minDist - distance;
            const separationX = (dx / distance) * overlap * 0.5;
            const separationY = (dy / distance) * overlap * 0.5;
            
            ball1.x -= separationX;
            ball1.y -= separationY;
            ball2.x += separationX;
            ball2.y += separationY;

            // Apply restitution
            ball1.vx *= PHYSICS_CONSTANTS.RESTITUTION;
            ball1.vy *= PHYSICS_CONSTANTS.RESTITUTION;
            ball2.vx *= PHYSICS_CONSTANTS.RESTITUTION;
            ball2.vy *= PHYSICS_CONSTANTS.RESTITUTION;
        }
    }

    selectBalls(count) {
        // Select balls based on their final positions and velocities
        const scores = this.balls.map(ball => {
            const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
            const distFromCenter = Math.sqrt(
                Math.pow(ball.x - this.width / 2, 2) + 
                Math.pow(ball.y - this.height / 2, 2)
            );
            
            // Score based on speed, position, and some randomness
            return {
                ball,
                score: speed * 0.3 + distFromCenter * 0.3 + Math.random() * 0.4
            };
        });

        scores.sort((a, b) => b.score - a.score);
        this.selectedBalls = scores.slice(0, count).map(s => s.ball);
        
        // Mark selected balls
        this.selectedBalls.forEach(ball => {
            ball.selected = true;
        });
    }

    update(dt) {
        this.balls.forEach(ball => {
            // Apply forces
            this.applyGravity(ball);
            this.applyAirTurbulence(ball, dt);
            
            // Update position
            ball.update(dt);
            
            // Check collisions
            this.checkBoundaryCollision(ball);
        });

        // Check ball-to-ball collisions
        for (let i = 0; i < this.balls.length; i++) {
            for (let j = i + 1; j < this.balls.length; j++) {
                this.checkBallCollision(this.balls[i], this.balls[j]);
            }
        }
    }

    draw() {
        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw container outline
        this.ctx.strokeStyle = '#334155';
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(0, 0, this.width, this.height);

        this.balls.forEach(ball => ball.draw(this.ctx));
    }

    async animate(duration, onComplete) {
        this.running = true;
        const startTime = Date.now();
        const fps = 60;
        const dt = 1 / fps;

        const loop = () => {
            if (!this.running) return;

            const elapsed = (Date.now() - startTime) / 1000;
            
            if (elapsed < duration) {
                this.update(dt);
                this.draw();
                this.animationFrame = requestAnimationFrame(loop);
            } else {
                this.running = false;
                onComplete();
            }
        };

        loop();
    }

    async generateNumbers(count) {
        return new Promise((resolve) => {
            // Initial explosion
            this.balls.forEach(ball => {
                const angle = Math.random() * Math.PI * 2;
                const speed = 200 + Math.random() * 200;
                ball.vx = Math.cos(angle) * speed;
                ball.vy = Math.sin(angle) * speed;
            });

            // Animate for 5 seconds
            this.animate(5, () => {
                // Select balls
                this.selectBalls(count);
                
                // Fade out non-selected balls
                const fadeOut = () => {
                    let allFaded = true;
                    this.balls.forEach(ball => {
                        if (!ball.selected && ball.opacity > 0) {
                            ball.opacity -= 0.05;
                            allFaded = false;
                        }
                    });

                    this.draw();

                    if (!allFaded) {
                        requestAnimationFrame(fadeOut);
                    } else {
                        // Return selected numbers
                        const numbers = this.selectedBalls
                            .map(b => b.number)
                            .sort((a, b) => a - b);
                        resolve(numbers);
                    }
                };

                fadeOut();
            });
        });
    }

    destroy() {
        this.running = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
}