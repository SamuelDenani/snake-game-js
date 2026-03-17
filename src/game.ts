const HEAD_COLOR = "#4949dd";
const BODY_COLOR = "#71f77c";
const APPLE_COLOR = "#cc4747";

export class Game {
  private lastFrame: number = 0;
  gameContext: CanvasRenderingContext2D;
  apples: Apple[] = [];
  snake!: Snake;
  isDead: boolean = false;
  isPaused: boolean = false;

  constructor(private tickRate: number = 400) {
    const canvas = document.querySelector("canvas") as HTMLCanvasElement;
    this.gameContext = canvas.getContext("2d") as CanvasRenderingContext2D;

    this.start();
  }

  start() {
    window.addEventListener("keydown", (ev) => {
      if (ev.code === "Escape") {
        this.isPaused = !this.isPaused;
        this.isDead = false;
      }
      requestAnimationFrame(this.loop);
    });

    this.apples.push(
      new Apple(
        this.gameContext,
        getRandomPosition(
          this.gameContext.canvas.width,
          this.gameContext.canvas.height
        )
      )
    );
    this.snake = new Snake(this.gameContext);

    requestAnimationFrame(this.loop);
  }

  update() {
    this.updatePoints();

    this.gameContext.clearRect(
      0,
      0,
      this.gameContext.canvas.width,
      this.gameContext.canvas.height
    );

    this.apples.forEach((apple) => apple.update());
    this.snake.update(this.apples, this.onDeath);
  }

  onDeath = () => {
    this.isDead = true;
    this.isPaused = true;

    this.validateGameState();
  };

  updatePoints() {
    const target = document.querySelector(".points");

    if (!target) return;

    target.textContent = String(this.snake.bodyParts.length);
  }

  validateGameState() {
    const stateEl = document.querySelector(".state") as Element;
    if (!stateEl) return;

    if (this.isDead) {
      return (stateEl.textContent = "DEAD!!!!!!!!!! >:(");
    }

    if (this.isPaused) {
      return (stateEl.textContent = "PAUSED");
    }

    stateEl.textContent = "";
  }

  loop = (time: number) => {
    this.validateGameState();

    if (this.isPaused) return;

    const deltaTime = time - this.lastFrame;

    if (deltaTime >= this.tickRate) {
      this.update();
      this.lastFrame = time;
    }

    requestAnimationFrame(this.loop);
  };
}

interface Position {
  x: number;
  y: number;
}

const Directions = {
  UP: "UP",
  RIGHT: "RIGHT",
  DOWN: "DOWN",
  LEFT: "LEFT",
} as const;

const DirectionsLookup: Record<string, keyof typeof Directions> = {
  ArrowUp: Directions.UP,
  KeyW: Directions.UP,
  ArrowRight: Directions.RIGHT,
  KeyD: Directions.RIGHT,
  ArrowDown: Directions.DOWN,
  KeyS: Directions.DOWN,
  ArrowLeft: Directions.LEFT,
  KeyA: Directions.LEFT,
} as const;

const OppositeDirectionsLookup: Record<
  keyof typeof Directions,
  keyof typeof Directions
> = {
  UP: Directions.DOWN,
  RIGHT: Directions.LEFT,
  DOWN: Directions.UP,
  LEFT: Directions.RIGHT,
};

class Snake {
  direction: keyof typeof Directions = Directions.RIGHT;
  position: Position = {
    x: 5,
    y: 5,
  };
  bodyParts: Position[] = [];

  constructor(private gameContext: CanvasRenderingContext2D) {
    this.start();
  }

  start() {
    window.addEventListener("keydown", (ev) => {
      const inputDirection = DirectionsLookup[ev.code];
      if (!inputDirection) return;

      const oppositeInputDirection = OppositeDirectionsLookup[inputDirection];
      if (this.direction === oppositeInputDirection) return;

      this.direction = inputDirection;
    });

    this.update();
  }

  update(apples: Apple[] = [], onDeath: () => void = () => {}) {
    const eatenApple = apples.find(
      (apple) =>
        apple.position.x === this.position.x &&
        apple.position.y === this.position.y
    );

    if (eatenApple) {
      // apples.splice(appleCollisionIdx, 1);
      eatenApple.eat();
      this.bodyParts.push({ ...this.position });
    }

    this.move();
    this.checkDeath(onDeath);
    this.render();
  }

  move() {
    this.bodyParts.unshift({ ...this.position });
    this.bodyParts.pop();

    // Chose switch statement for the sake of readability
    switch (this.direction) {
      case Directions.UP: {
        if (this.position.y <= 0) {
          this.position.y = this.gameContext.canvas.height;

          return;
        }

        this.position.y--;
        return;
      }
      case Directions.RIGHT: {
        if (this.position.x >= this.gameContext.canvas.width) {
          this.position.x = 0;

          return;
        }

        this.position.x++;
        return;
      }
      case Directions.DOWN: {
        if (this.position.y >= this.gameContext.canvas.height) {
          this.position.y = 0;

          return;
        }

        this.position.y++;
        return;
      }
      case Directions.LEFT: {
        if (this.position.x <= 0) {
          this.position.x = this.gameContext.canvas.width;

          return;
        }

        this.position.x--;
        return;
      }
    }
  }

  checkDeath(onDeath: () => void) {
    const collidedWithBody = this.bodyParts.some(
      (part) => part.x === this.position.x && part.y === this.position.y
    );

    if (collidedWithBody) {
      this.bodyParts = [];
      onDeath();
    }
  }

  render() {
    this.gameContext.fillStyle = HEAD_COLOR;
    this.gameContext.fillRect(this.position.x, this.position.y, 1, 1);

    this.bodyParts.forEach((bodyPart) => {
      this.gameContext.fillStyle = BODY_COLOR;

      this.gameContext.fillRect(bodyPart.x, bodyPart.y, 1, 1);
    });
  }
}

class Apple {
  constructor(
    private gameContext: CanvasRenderingContext2D,
    public position: Position
  ) {
    this.start();
  }

  start() {
    this.update();
  }

  update() {
    this.gameContext.fillStyle = APPLE_COLOR;
    this.gameContext.fillRect(this.position.x, this.position.y, 1, 1);
  }

  eat() {
    this.position = getRandomPosition(
      this.gameContext.canvas.width,
      this.gameContext.canvas.height
    );
  }
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min) + min);
}

function getRandomPosition(width: number, height: number): Position {
  const x = getRandomInt(0, width);
  const y = getRandomInt(0, height);

  return { x, y };
}
