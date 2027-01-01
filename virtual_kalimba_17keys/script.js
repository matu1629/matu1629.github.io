window.addEventListener("load", init);

class KeyIdCode {
  constructor(key, id, code) {
    this.key = key;
    this.id = id;
    this.code = code;
  }
}

const DEFINE_KEYS = [
  new KeyIdCode("1", "#d6" ,86),
  new KeyIdCode("2", "#b5", 83),
  new KeyIdCode("3", "#g5", 79),
  new KeyIdCode("q", "#e5", 76),
  new KeyIdCode("w", "#c5", 72),
  new KeyIdCode("e", "#a4", 69),
  new KeyIdCode("r", "#f4", 65),
  new KeyIdCode("t", "#d4", 62),
  new KeyIdCode("y", "#c4", 60),
  new KeyIdCode("u", "#e4", 64),
  new KeyIdCode("i", "#g4", 67),
  new KeyIdCode("o", "#b4", 71),
  new KeyIdCode("p", "#d5", 74),
  new KeyIdCode("8", "#f5", 77),
  new KeyIdCode("9", "#a5", 81),
  new KeyIdCode("0", "#c6", 84),
  new KeyIdCode("-", "#e6", 88),
];

function changeClass(target, before, after) {
  document.querySelectorAll(target).forEach((e) => {
    if (e.classList.contains(before)) {
      e.classList.remove(before);
    }
    if (!e.classList.contains(after)) {
      e.classList.add(after);
    }
  });
}

class Sound {
  constructor() {
    this.ac = undefined; //Audio Context
    this.osc = []; //Oscillator
    this.gn = []; //Gain(volume)
    this.isPlay = false;
  }
  touch(index) {
    if (!this.isPlay) {
      return false;
    }
    this.gn[index].gain.cancelScheduledValues(this.ac.currentTime);
    this.gn[index].gain.setValueAtTime(0.0, 0.0);
    return true;
  }
  ring(index) {
    if (!this.isPlay) {
      return false;
    }
    this.gn[index].gain.setValueAtTime(0.5, 0.0);
    this.gn[index].gain.exponentialRampToValueAtTime(0.001, this.ac.currentTime + 3.0);
    this.gn[index].gain.setValueAtTime(0.0, this.ac.currentTime + 3.0);
    return true;
  }
  start(keys) {
    if (this.isPlay) {
      return false;
    }
    const real = new Float32Array([0, 8, 0, 0, 16, 0, 0, 0]);
    const imag = new Float32Array([0, 0, 0, 0, 0, 0, 0, 0]);
    this.ac = new window.AudioContext();
    keys.forEach((e) => {
      const osc = this.ac.createOscillator();
      osc.frequency.value = 440.0 * Math.pow(2.0, (e.code - 69) / 12.0);
      osc.detune.value = 0;
      osc.setPeriodicWave(this.ac.createPeriodicWave(real, imag));
      const gn = this.ac.createGain();
      gn.gain.value = 0.0;
      osc.connect(gn).connect(this.ac.destination);
      osc.start();
      this.osc.push(osc);
      this.gn.push(gn);
    });
    this.isPlay = true;
    return true;
  }
  stop() {
    if (!this.isPlay) {
      return false;
    }
    this.osc.forEach(e => e.stop());
    this.ac = undefined; //Audio Context
    this.osc = []; //Oscillator
    this.gn = []; //Gain(volume)
    this.isPlay = false;
    return true;
  }
}

class Kalimba {
  constructor(keys, id) {
    this.keys = keys;
    this.sound = new Sound();
    this.id = id;
  }
  start() {
    if (this.sound.start(this.keys)) {
      changeClass(this.id, "stop", "start");
    }
  }
  stop() {
    if (this.sound.stop()) {
      changeClass(this.id, "start", "stop");
    }
  }
  touch(key) {
    const index = this.keys.findIndex(e => e.key === key);
    if (index < 0) {
      return false;
    }
    if (this.sound.touch(index)) {
      changeClass(this.keys[index].id, "release", "touch");
    }
    return true;
  }
  release(key) {
    const index = this.keys.findIndex(e => e.key === key);
    if (index < 0) {
      return false;
    }
    if (this.sound.ring(index)) {
      changeClass(this.keys[index].id, "touch", "release");
    }
    return true;
  }
  releaseOnly(key) {
    const index = this.keys.findIndex(e => e.key === key);
    if (index < 0) {
      return false;
    }
    if (this.sound.isPlay) {
      changeClass(this.keys[index].id, "touch", "release");
    }
    return true;
  }
}

let kalimba = undefined;

function start() {
  kalimba.start();
}

function stop() {
  kalimba.stop();
}

function keydown(e) {
  if (e.key === "Home") {
    start();
  } else {
    kalimba.touch(e.key);
  }
}

function keyup(e) {
  kalimba.release(e.key);
}

function getHitKey(id) {
  return DEFINE_KEYS.find(e => id === e.id.substring(1)).key;
}

function mouseenter(e) {
  kalimba.touch(getHitKey(e.currentTarget.id));
}

function mouseup(e) {
  kalimba.release(getHitKey(e.currentTarget.id));
}

function mouseleave(e) {
  kalimba.releaseOnly(getHitKey(e.currentTarget.id));
}

function touchstart(e) {
  e.preventDefault();
  kalimba.touch(getHitKey(e.currentTarget.id));
}

function touchend(e) {
  e.preventDefault();
  kalimba.release(getHitKey(e.currentTarget.id));
}

function touchcancel(e) {
  e.preventDefault();
  kalimba.releaseOnly(getHitKey(e.currentTarget.id));
}

function init() {
  kalimba = new Kalimba(DEFINE_KEYS, "#kalimba");
  document.addEventListener("keydown", keydown);
  document.addEventListener("keyup", keyup);
  document.querySelectorAll(".key").forEach((e) => {
    e.addEventListener("mouseenter", mouseenter);
    e.addEventListener("mouseup", mouseup);
    e.addEventListener("mouseleave", mouseleave);
    e.addEventListener("touchstart", touchstart);
    e.addEventListener("touchend", touchend);
    e.addEventListener("touchcancel", touchcancel);
  });
  document.getElementById("kalimba").addEventListener("click", start);
  window.addEventListener("blur", stop);
}
