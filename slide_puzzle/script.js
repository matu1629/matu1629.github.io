/* If you're feeling fancy you can add interactivity 
    to your site with Javascript */

window.addEventListener('load', eventWindowLoaded, false);

let canvas;
let canvasTemp;
let canvasCtrl;
let picture;
let puzzle;
let controler;

class ColorData {
  constructor() {
    this.level = Math.random() * 256;
    this.bl = this.level;
    this.direction = (Math.random() < 0.5 ? -1 : 1);
    this.bd = this.direction;
    this.axis = (Math.random() < 0.5 ? 0 : 1);
    this.slope = Math.random() * 9 - 4;
  }
  sl() {
    let v = Math.floor(this.level);
    if (v < 0) {
      v = 0;
    } else if (v > 255) {
      v = 255;
    }
    return v + '';
  }
  colorDirection(c, s, d) {
    const v = c + s;
    if (v < 0) {
      return 1;
    } else if (v > 255) {
      return -1;
    }
    return d;
  }
  update() {
    this.direction = this.colorDirection(this.level, this.slope, this.direction);
    this.level += this.direction * this.slope;
  }
  reset() {
    this.direction = this.bd;
    this.level = this.bl;
  }
}

class ColorList {
  constructor() {
    this.list = [new ColorData(), new ColorData(), new ColorData()];
  }
  getColor() {
    return `rgb(${this.list[0].sl()}, ${this.list[1].sl()}, ${this.list[2].sl()})`;
  }
  update(a) {
    this.list.forEach((l) => {
      if (l.axis === a) {
        l.update();
      }
    });
  }
  reset(a) {
    this.list.forEach((l) => {
      if (l.axis === a) {
        l.reset();
      }
    });
  }
}

class Picture {
  constructor(context, width, height, contextTemp) {
    this.context = context;
    this.width = width;
    this.height = height;
    this.sizeX = 0;
    this.sizeY = 0;
    this.number = 0;
    this.contextTemp = contextTemp;
    this.rectSize = 0;
    this.rectSizeList = [2, 3, 4, 5, 6];
    this.rectNumX = 0;
    this.rectNumY = 0;
    this.pw = 0;
    this.ph = 0;
    this.pieces;
    this.textMergen = {'x': 0, 'y': 0};
    this.fontSize = '';
    this.colorStep = 0;
    this.imgSites;
    this.thanksEnabled = false;
  }
  init(sizeX, sizeY) {
    this.sizeX = sizeX;
    this.sizeY = sizeY;
    this.number = this.sizeX * this.sizeY;
    this.pw = this.width / this.sizeX;
    this.ph = this.height / this.sizeY;
    this.pieces = new Array(this.number);
    this.rectSize = this.rectSizeList[Math.floor(Math.random() * this.rectSizeList.length)];
    this.rectNumX = Math.floor(this.width / this.rectSize);
    this.rectNumY = Math.floor(this.height / this.rectSize);
    this.textMergen.y = this.ph / 3;
    this.fontSize = (Math.floor(144 / this.sizeX)) + 'px serif';
    this.colorStep = Math.floor(255 / this.number);
    this.imgSites = new Array(this.number);
    for (let y = 0; y < this.sizeY; ++y) {
      let index = this.sizeX * y;
      for (let x = 0; x < this.sizeX; ++x) {
        this.pieces[index] = {'x': x * this.pw, 'y': y * this.ph};
        this.imgSites[index] = {'x': this.pieces[index].x, 'y': this.pieces[index].y};
        ++index;
      }
    }
  }
  drawTemp() {
    this.contextTemp.clearRect(0, 0, this.width, this.height);
    const cl = new ColorList();
    for (let i = 0; i < this.rectNumX; ++i) {
      for (let j = 0; j < this.rectNumY; ++j) {
        this.contextTemp.fillStyle = cl.getColor();
        this.contextTemp.fillRect(i * this.rectSize, j * this.rectSize, this.rectSize, this.rectSize);
        cl.update(0);
      }
      cl.update(1);
      cl.reset(0);
    }
  }
  opening() {
    this.contextTemp.clearRect(0, 0, this.width, this.height);
    this.context.clearRect(0, 0, this.width, this.height);
    this.context.font = (Math.floor(this.width / 20)) + 'px serif';
    this.context.fillStyle = 'black';
    this.context.fillText('Do you like puzzles ?', 0, this.height * 0.1);
    this.context.fillText('This is a slide puzzle !', 0, this.height * 0.2);
    this.context.fillText('Please choose a puzzle size panel !', 0, this.height * 0.3);
    this.context.fillText('Let\'s enjoy the puzzle !', 0, this.height * 0.4);
  }
  thanks() {
    if (!this.thanksEnabled) {
      return;
    }
    this.context.fillStyle = 'rgb(90, 160, 250)';
    this.context.fillRect(0, 0, this.width, this.height);
    this.context.font = (Math.floor(this.width / 20)) + 'px serif';
    this.context.fillStyle = 'black';
    this.context.fillText('Thank you for enjoying the puzzle !', 0, this.height * 0.1);
    this.context.fillText('Thanks the p5.js !', 0, this.height * 0.2);
    this.context.fillText('Thanks the internet !', 0, this.height * 0.3);
    this.context.fillText('Thanks the world !', 0, this.height * 0.4);
  }
  draw(complete, seeds) {
    if (seeds.length !== this.pieces.length){
      return;
    }
    this.context.clearRect(0, 0, this.width, this.height);
    if (complete) {
      const img = this.contextTemp.getImageData(0, 0, this.width, this.height);
      if (img != undefined) {
        this.context.putImageData(img, 0, 0);
      }
      return;
    }
    this.context.font = this.fontSize;
    for (let i = 0; i < seeds.length; ++i) {
      if (seeds[i] === seeds.length - 1) {
        continue;
      }
      const p = this.pieces[i];
      const img = this.contextTemp.getImageData(this.imgSites[seeds[i]].x, this.imgSites[seeds[i]].y, this.pw, this.ph);
      if (img == undefined) {
        this.context.fillStyle = 'rgb(' + (seeds[i] * this.colorStep) + ', 100, 100)';
        this.context.fillRect(p.x, p.y, this.pw, this.ph);
      } else {
        this.context.putImageData(img, p.x, p.y, 0, 0, this.pw, this.ph);
      }
      const label = (seeds[i] + 1) + '';
      this.context.strokeStyle = 'white';
      this.context.strokeText(label, p.x + this.textMergen.x, p.y + this.textMergen.y);
      this.context.fillStyle = 'black';
      this.context.fillText(label, p.x + this.textMergen.x, p.y + this.textMergen.y);
    }
  }
  isClickPiece(x, y, i) {
    return (this.pieces[i].x < x &&
        (this.pieces[i].x + this.pw) > x &&
        this.pieces[i].y < y &&
        (this.pieces[i].y + this.ph) > y);
  }
}

class Controler {
  constructor(context, width, height) {
    this.context = context;
    this.width = width;
    this.height = height;
    this.puzzleSize = 0;
    this.sizeList = [2, 3, 4, 5, 6];
    this.fontSize = (Math.floor(this.width / 20)) + 'px serif';
    this.panelXStep = this.width / 8;
    this.panelY = this.width / 20;
    this.panelSize = this.width / 10;
    this.stringY = this.panelY + this.panelSize / 2;
  }
  draw() {
    this.context.clearRect(0, 0, this.width, this.height);
    this.context.font = this.fontSize;
    for (let i = 0; i < this.sizeList.length; ++i) {
      this.context.fillStyle = (this.sizeList[i] === this.puzzleSize ? 'rgb(201, 201, 201)' : 'rgb(150, 150, 150)');
      this.context.fillRect((i * this.panelXStep), this.panelY, this.panelSize, this.panelSize);
      this.context.fillStyle = (this.sizeList[i] === this.puzzleSize ? 'rgb(1, 1, 1)' : 'rgb(50, 50, 50)');
      this.context.fillText(this.sizeList[i] + '', (i * this.panelXStep), this.stringY);
    }
  }
  updateByIndex(i) {
    if (i < 0 || i > (this.sizeList.length - 1)) {
      return false;
    }
    this.puzzleSize = this.sizeList[i];
    return true;
  }
  updateByNumber(n) {
    for (let i = 0; i < this.sizeList.length; ++i) {
      if (n === this.sizeList[i]) {
        this.puzzleSize = n;
        return true;
      }
    }
    return false;
  }  isClickButton(x, y, i) {
    const px = i * this.panelXStep;
    return (px < x &&
        (px + this.panelSize) > x &&
        this.panelY < y &&
        (this.panelY + this.panelSize) > y);
  }
}

class Puzzzle {
  constructor() {
    this.sizeX = 0;
    this.sizeY = 0;
    this.number = 0;
    this.lastIndex = 0;
    this.spaceIndex = 0;
    this.complete = false;
    this.seeds;
  }
  init(seeds, sizeX, sizeY) {
    this.sizeX = sizeX;
    this.sizeY = sizeY;
    this.number = this.sizeX * this.sizeY;
    this.lastIndex = this.number - 1;
    this.spaceIndex = this.lastIndex;
    this.complete = false;
    this.seeds = new Array(seeds.length);
    for (let i = 0; i < seeds.length; ++i) {
      this.seeds[i] = seeds[i];
    }
  }
  isMovable(i) {
    return ((i === this.spaceIndex - this.sizeX) ||
        (i === this.spaceIndex - 1) ||
        (i === this.spaceIndex + 1) ||
        (i === this.spaceIndex + this.sizeX));
  }
  update(i) {
    if (this.complete) {
      return false;
    }
    [this.seeds[this.spaceIndex], this.seeds[i]] = [this.seeds[i], this.seeds[this.spaceIndex]];
    this.spaceIndex = i;
    if (this.isSorted()) {
      this.complete = true;
    }
    return true;
  }
  isSorted() {
    for (let i = 0; i < this.lastIndex; ++i) {
      if (i !== this.seeds[i]) {
        return false;
      }
    }
    return true;
  }
  isSpaceRightEdge() {
    return (((this.spaceIndex + 1) % this.sizeX) === 0);
  }
  isSpaceLeftEdge() {
    return ((this.spaceIndex % this.sizeX) === 0);
  }
  isOutOfIndex(i) {
    return (i < 0 || i > this.lastIndex);
  }
}

function drawPuzzle() {
  picture.draw(puzzle.complete, puzzle.seeds);
}

function moveByClick(x, y) {
  if (puzzle.complete) {
    return;
  } else if (puzzle.number === 0) {
    return;
  }
  for (let i = 0; i < puzzle.number; ++i) {
    if (!puzzle.isMovable(i)) {
      continue;
    }
    if (picture.isClickPiece(x, y, i)) {
      if (puzzle.update(i)) {
        drawPuzzle();
        return;
      }
    }
  }
}

function moveByKey(key) {
  if (puzzle.complete) {
    return;
  } else if (puzzle.number === 0) {
    return;
  }
  let index = puzzle.spaceIndex;
  switch (key) {
    case 'h':
    case 'ArrowLeft':
      if (puzzle.isSpaceRightEdge()) {
        return;
      }
      index += 1;
      break;
    case 'j':
    case 'ArrowDown':
      index -= puzzle.sizeX;
      break;
    case 'k':
    case 'ArrowUp':
      index += puzzle.sizeX;
      break;
    case 'l':
    case 'ArrowRight':
      if (puzzle.isSpaceLeftEdge()) {
        return;
      }
      index -= 1;
      break;
    default:
      return;
  }
  if (puzzle.isOutOfIndex(index)) {
    return;
  }
  if (index !== puzzle.spaceIndex) {
    if (puzzle.update(index)) {
      drawPuzzle();
    }
  }
}

function selectByClick(x, y) {
  for (let i = 0; i < controler.sizeList.length; ++i) {
    if (controler.isClickButton(x, y, i)) {
      if (controler.updateByIndex(i)) {
        initPuzzle();
      }
      return;
    }
  }
}

function selectByKey(key) {
  const number = Number.parseInt(key, 10);
  if (Number.isNaN(number)) {
    return;
  }
  if (controler.updateByNumber(number)) {
    initPuzzle();
  }
}

function thanksByKey(key) {
  if (key === 't') {
    picture.thanksEnabled = !picture.thanksEnabled;
    if (picture.thanksEnabled) {
      picture.thanks();
    } else {
      if (picture.number === 0) {
        picture.opening();
      } else {
        drawPuzzle();
      }
    }
  }
}

function createSeeds(seeds) {
  if (!Array.isArray(seeds)) {
    return false;
  } else if (seeds.length < 4) {
    return false;
  }
  let data = new Array(seeds.length);
  const maxLoop = Math.floor(data.length / 2) + 2;
  let loop = 0;
  while (true) {
    for (let i = 0; i < data.length; ++i) {
      data[i] = i;
    }
    if (loop === maxLoop) {
      let idx1 = 0;
      let idx2 = data.length - 2;
      [data[idx2], data[idx1]] = [data[idx1], data[idx2]];
      idx1 = Math.floor(data.length / 2);
      idx2 = idx1 - 1;
      [data[idx2], data[idx1]] = [data[idx1], data[idx2]];
      console.log('limit over! set default');
      break;
    }
    let count = 0;
    for (let i = data.length - 2; i >= 0; --i) {
      let rand = Math.floor(Math.random() * (i + 1));
      if (i !== rand) {
        [data[rand], data[i]] = [data[i], data[rand]];
        count++;
      }
    }
    if (count > 0 && count % 2 === 0) {
      break;
    }
    loop++;
  }
  for (let i = 0; i < seeds.length; ++i) {
    seeds[i] = data[i];
  }
  return true;
}

function initPuzzle() {
  let seeds = new Array(controler.puzzleSize ** 2);
  if (!createSeeds(seeds)) {
    console.log('createSeeds failed');
  }
  puzzle.init(seeds, controler.puzzleSize, controler.puzzleSize);
  picture.init(controler.puzzleSize, controler.puzzleSize);
  picture.drawTemp();
  drawPuzzle();
  controler.draw();
}

function init() {
  canvas = document.getElementById('cvs');
  let context = canvas.getContext('2d', { willReadFrequently: true });
  canvasTemp = document.getElementById('temp');
  canvasTemp.style.display="none";
  let contextTemp = canvasTemp.getContext('2d', { willReadFrequently: true });
  canvasCtrl = document.getElementById('ctrl');
  let contextCtrl = canvasCtrl.getContext('2d', { willReadFrequently: true });

  canvas.width = 360;
  canvas.height = 360;
  canvasTemp.width = canvas.width;
  canvasTemp.height = canvas.height;
  canvasCtrl.width = canvas.width;
  canvasCtrl.height = 100;

  puzzle = new Puzzzle();
  picture = new Picture(context, canvas.width, canvas.height, contextTemp);
  controler = new Controler(contextCtrl, canvasCtrl.width, canvasCtrl.height);
  picture.opening();
  controler.draw();

  canvas.addEventListener('mouseup', onMouseUp, false);
  canvasCtrl.addEventListener('mouseup', onMouseUpCtrl, false);
  window.addEventListener('keydown', onKeyDown, false);
  canvasCtrl.focus();
}

function onMouseUp(e) {
  let rect = e.target.getBoundingClientRect();
  moveByClick((e.clientX - rect.left), (e.clientY - rect.top));
}

function onMouseUpCtrl(e) {
  let rect = e.target.getBoundingClientRect();
  selectByClick((e.clientX - rect.left), (e.clientY - rect.top));
}

function onKeyDown(e) {
  moveByKey(e.key);
  selectByKey(e.key);
  thanksByKey(e.key);
}

function eventWindowLoaded() {
  init();
}