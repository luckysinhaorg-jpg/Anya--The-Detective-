class GameWorld {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        this.levelLength = 3500;
        this.platforms = [];
        this.collectibles = [];
        this.obstacles = [];
        this.trees = [];
        this.house = null;
        
        this.bgImage = new Image();
        this.bgImage.src = '../assets/bg.png';
        
        this.stoneImage = new Image();
        this.stoneImage.src = '../Pictures/Stone.png';

        this.dustbinImage = new Image();
        this.dustbinImage.src = '../Pictures/dustbin.png';

        this.coinImage = new Image();
        this.coinImage.src = '../Pictures/coins.png';

        this.pieceImage = new Image();
        this.pieceImage.src = '../Pictures/puzzle piece.png';

        this.treeImage = new Image();
        this.treeImage.src = '../Pictures/tree.png';
        
        this.loidImage = new Image();
        this.loidImage.src = '../Pictures/Loid.png';
        
        this.yorImage = new Image();
        this.yorImage.src = '../Pictures/Yor.png';
        
        this.levelIndex = 1;
    }

    loadLevel(index) {
        this.levelIndex = index;
        this.platforms = [];
        this.collectibles = [];
        this.obstacles = [];
        this.trees = [];
        
        for (let t = 100; t < this.levelLength; t += 300 + Math.random() * 200) {
            this.trees.push({ x: t, y: 360 - 150, width: 80, height: 150 });
        }
        
        // Ground floor
        this.platforms.push({ x: 0, y: 360, width: this.levelLength + 500, height: 40 });
        
        let gap = 0;
        for (let i = 400; i < this.levelLength - 500; i += 300) {
            // Floating platforms
            let platY = 280 - Math.random() * 60;
            if (Math.random() > 0.4) {
                this.platforms.push({ x: i, y: platY, width: 120, height: 20 });
                // Sometimes put points on platforms
                if (Math.random() > 0.3) {
                     this.collectibles.push({ x: i + 40, y: platY - 40, width: 25, height: 25, type: 'peanut', collected: false });
                }
            }
            
            // Obstacles
            if (Math.random() > 0.4) {
                 this.obstacles.push({ x: i + 150, y: 320, width: 40, height: 40, type: 'stone' }); 
            } else if (Math.random() > 0.6) {
                 this.obstacles.push({ x: i + 50, y: 320, width: 40, height: 40, type: 'dustbin' }); 
            }
            
            // Ground Collectibles
            if (Math.random() > 0.3) {
                 this.collectibles.push({ x: i + 200, y: 330, width: 20, height: 20, type: 'peanut', collected: false });
            }
        }
        
        // Stella Star Puzzle Pieces (always 2 per level)
        this.collectibles.push({ x: 900, y: 280, width: 30, height: 30, type: 'piece', collected: false });
        this.collectibles.push({ x: 2500, y: 300, width: 30, height: 30, type: 'piece', collected: false });
        
        // The Physical House
        this.house = { x: this.levelLength - 200, y: 160, width: 200, height: 200 };
    }

    draw(cameraX) {
        // Draw Parallax BG
        if (this.bgImage.complete && this.bgImage.naturalWidth !== 0) {
            for(let i = 0; i < 5; i++) {
                this.ctx.drawImage(this.bgImage, i * 800 - (cameraX * 0.3) % 800, 0, 800, 400);
            }
        } else {
            this.ctx.fillStyle = '#ebedee';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        // Draw Trees
        for (let t of this.trees) {
            if (this.treeImage.complete && this.treeImage.naturalHeight !== 0) {
                this.ctx.drawImage(this.treeImage, t.x - cameraX, t.y, t.width, t.height);
            }
        }
        
        // Draw Platforms
        this.ctx.fillStyle = '#b2fba5'; // Pastel green
        for (let p of this.platforms) {
            this.ctx.fillRect(p.x - cameraX, p.y, p.width, p.height);
            this.ctx.strokeStyle = '#2d6a4f';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(p.x - cameraX, p.y, p.width, p.height);
        }
        
        // Draw Collectibles
        for (let c of this.collectibles) {
            if (!c.collected) {
                if (c.type === 'piece') {
                    if (this.pieceImage.complete && this.pieceImage.naturalHeight !== 0) {
                        this.ctx.drawImage(this.pieceImage, c.x - cameraX, c.y, c.width, c.height);
                    } else {
                        this.ctx.fillStyle = '#ffdf00'; // Gold star fragment
                        this.ctx.beginPath();
                        this.ctx.moveTo(c.x + c.width/2 - cameraX, c.y);
                        this.ctx.lineTo(c.x + c.width - cameraX, c.y + c.height);
                        this.ctx.lineTo(c.x - cameraX, c.y + c.height);
                        this.ctx.fill();
                    }
                } else {
                    if (this.coinImage.complete && this.coinImage.naturalHeight !== 0) {
                        // slightly adjust display size
                        this.ctx.drawImage(this.coinImage, c.x - cameraX - 5, c.y - 5, c.width + 10, c.height + 10);
                    } else {
                        this.ctx.fillStyle = '#d2a679'; // Peanut
                        this.ctx.beginPath();
                        this.ctx.ellipse(c.x - cameraX + c.width/2, c.y + c.height/2, c.width/2, c.height/3, 0, 0, Math.PI*2);
                        this.ctx.fill();
                    }
                }
            }
        }
        
        // Draw Obstacles (stones/dustbins fallback)
        for (let o of this.obstacles) {
            if (o.type === 'stone') {
                if (this.stoneImage.complete && this.stoneImage.naturalHeight !== 0) {
                    this.ctx.drawImage(this.stoneImage, o.x - cameraX, o.y - 10, o.width, o.height + 10);
                } else {
                    this.ctx.fillStyle = '#7f8c8d';
                    this.ctx.fillRect(o.x - cameraX, o.y, o.width, o.height);
                }
            } else if (o.type === 'dustbin') {
                if (this.dustbinImage.complete && this.dustbinImage.naturalHeight !== 0) {
                    this.ctx.drawImage(this.dustbinImage, o.x - cameraX, o.y - 10, o.width, o.height + 10);
                } else {
                    this.ctx.fillStyle = '#34495e';
                    this.ctx.fillRect(o.x - cameraX, o.y, o.width, o.height);
                }
            }
        }
        
        // Draw House Endpoint
        this.ctx.fillStyle = '#ffb6c1';
        this.ctx.fillRect(this.house.x - cameraX, this.house.y, this.house.width, this.house.height);
        
        this.ctx.fillStyle = '#ff7b93'; // Roof
        this.ctx.beginPath();
        this.ctx.moveTo(this.house.x - 20 - cameraX, this.house.y);
        this.ctx.lineTo(this.house.x + this.house.width/2 - cameraX, this.house.y - 60);
        this.ctx.lineTo(this.house.x + this.house.width + 20 - cameraX, this.house.y);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#ffeaa7'; // Door
        this.ctx.fillRect(this.house.x + 75 - cameraX, this.house.y + 100, 50, 100);
        
        this.ctx.fillStyle = '#333';
        this.ctx.font = 'bold 22px Outfit';
        this.ctx.fillText("House " + this.levelIndex, this.house.x + 55 - cameraX, this.house.y + 40);
        
        // Draw Parents next to house
        if (this.levelIndex === 5) {
            let groundY = 360; // Ground platform starts at 360
            let parentW = 50;
            let parentH = 80;
            if (this.loidImage.complete && this.loidImage.naturalHeight !== 0) {
                this.ctx.drawImage(this.loidImage, this.house.x - 70 - cameraX, groundY - parentH, parentW, parentH);
            }
            if (this.yorImage.complete && this.yorImage.naturalHeight !== 0) {
                this.ctx.drawImage(this.yorImage, this.house.x - 130 - cameraX, groundY - parentH, parentW, parentH);
            }
        }
    }
}
