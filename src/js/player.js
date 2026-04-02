class Player {
    constructor(canvasWidth, canvasHeight) {
        this.width = 30; // Aspect ratio adjusting for sprite
        this.height = 45;
        this.x = 100;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.jumpPower = -12;
        this.gravity = 0.6;
        this.gravityEnabled = true;
        this.isGrounded = false;
        
        // Load image asset
        this.image = new Image();
        this.image.src = '../Pictures/Anya_2.png';
        
        // Input tracking
        this.keys = {
            left: false,
            right: false,
            up: false,
            down: false
        };
    }

    update(levelWidth, platforms) {
        // Horizontal movement with acceleration/friction
        if (this.keys.left) {
            this.vx -= 1;
        } else if (this.keys.right) {
            this.vx += 1;
        } else {
            this.vx *= 0.8; // friction
        }

        // Velocity limits
        if (this.vx > this.speed) this.vx = this.speed;
        if (this.vx < -this.speed) this.vx = -this.speed;
        if (Math.abs(this.vx) < 0.5) this.vx = 0;

        // Jumping
        if (this.keys.up && this.isGrounded) {
            this.vy = this.jumpPower;
            this.isGrounded = false;
        }
        
        // Gravity
        if (this.gravityEnabled) {
            this.vy += this.gravity;
        } else {
            if (this.keys.up) this.vy -= 0.5;
            else if (this.keys.down) this.vy += 0.5;
            else this.vy *= 0.9;
        }
        
        // Apply velocity
        this.x += this.vx;
        this.y += this.vy;
        
        // Screen bounds
        if (this.x < 0) {
            this.x = 0;
            this.vx = 0;
        }
        if (this.x > levelWidth - this.width) {
            this.x = levelWidth - this.width;
            this.vx = 0;
        }
        
        // Collision detection with platforms
        this.isGrounded = false;
        for (let plat of platforms) {
            if (this.checkCollision(this, plat)) {
                // If player is falling downwards onto the platform
                if (this.vy > 0 && this.y + this.height - this.vy <= plat.y + 10) {
                    this.y = plat.y - this.height;
                    this.vy = 0;
                    this.isGrounded = true;
                }
            }
        }
        
        // Bottom bound death pit safeguard
        if (this.y > 600) {
            this.y = 0; // Respawn at top
            this.x -= 200; // Push back slightly
            this.vy = 0;
            if(this.x < 100) this.x = 100;
        }
    }

    checkCollision(rect1, rect2) {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.height + rect1.y > rect2.y
        );
    }

    draw(ctx, cameraX) {
        if (this.image.complete && this.image.naturalHeight !== 0) {
            // Draw generated Anya sprite
            ctx.drawImage(this.image, this.x - cameraX - 10, this.y - 5, this.width + 20, this.height + 10);
        } else {
            // Fallback pink rectangle
            ctx.fillStyle = '#ff8fa3';
            ctx.fillRect(this.x - cameraX, this.y, this.width, this.height);
        }
    }
}
