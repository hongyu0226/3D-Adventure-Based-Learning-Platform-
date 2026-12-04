import type { SubjectId } from '../types/learniverse';
import type { EggyLayoutStyle } from '../data/eggyStageMatrix';

/** 多元背景配樂曲風識別代號（依大廳、五科世界與五大蛋仔玩法即時切換） */
export type BgmTrackId =
  | 'lobby'
  | 'chinese'
  | 'english'
  | 'math'
  | 'social'
  | 'science'
  | 'stage_candy_race'
  | 'stage_conveyor'
  | 'stage_hex_survival'
  | 'stage_sky_islands'
  | 'stage_turntable'
  | 'stage_boss';

interface BgmTrackSpec {
  stepMs: number;
  melodyWave: OscillatorType;
  bassWave: OscillatorType;
  melody: number[];
  bass: number[];
  harmonies?: number[];
}

// 十二首風格鮮明的原創合成背景旋律，涵蓋大廳、五大學科世界與五種蛋仔闖關模式
const BGM_TRACKS: Record<BgmTrackId, BgmTrackSpec> = {
  // 主大廳：明亮歡快 C 大調蛋仔派對木琴進行曲
  lobby: {
    stepMs: 360,
    melodyWave: 'triangle',
    bassWave: 'sine',
    melody: [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
      698.46, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99, 523.25,
      587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25, 0,
    ],
    bass: [261.63, 329.63, 349.23, 392.0, 349.23, 329.63, 392.0, 261.63],
  },
  // 國語書院：清脆五聲音階古風奇幻撥弦旋律
  chinese: {
    stepMs: 410,
    melodyWave: 'triangle',
    bassWave: 'sine',
    melody: [
      523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 0,
      783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 0,
      659.25, 783.99, 587.33, 659.25, 523.25, 587.33, 659.25, 783.99,
      880.0, 783.99, 659.25, 587.33, 523.25, 0, 523.25, 0,
    ],
    bass: [261.63, 392.0, 293.66, 392.0, 329.63, 293.66, 261.63, 392.0],
  },
  // 英語港灣：輕快 G 大調航海跳音冒險進行曲
  english: {
    stepMs: 335,
    melodyWave: 'triangle',
    bassWave: 'triangle',
    melody: [
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 587.33,
      392.0, 587.33, 659.25, 739.99, 783.99, 0, 587.33, 0,
      659.25, 783.99, 880.0, 783.99, 739.99, 659.25, 587.33, 493.88,
      587.33, 659.25, 783.99, 587.33, 493.88, 392.0, 392.0, 0,
    ],
    bass: [196.0, 293.66, 246.94, 293.66, 329.63, 293.66, 246.94, 196.0],
  },
  // 數學王國：F 大調水晶八音盒亮麗思考律動
  math: {
    stepMs: 345,
    melodyWave: 'sine',
    bassWave: 'triangle',
    melody: [
      698.46, 523.25, 587.33, 698.46, 880.0, 698.46, 659.25, 523.25,
      587.33, 659.25, 698.46, 880.0, 932.33, 880.0, 698.46, 0,
      783.99, 698.46, 659.25, 587.33, 523.25, 659.25, 783.99, 880.0,
      1046.5, 880.0, 783.99, 659.25, 698.46, 0, 523.25, 0,
    ],
    bass: [349.23, 261.63, 293.66, 329.63, 349.23, 261.63, 329.63, 349.23],
  },
  // 社會城市：溫暖親切 A 小調轉 C 大調森林民謠漫步曲
  social: {
    stepMs: 395,
    melodyWave: 'sine',
    bassWave: 'sine',
    melody: [
      440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 493.88, 523.25,
      587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 0,
      698.46, 659.25, 587.33, 523.25, 493.88, 523.25, 587.33, 659.25,
      523.25, 493.88, 440.0, 392.0, 440.0, 0, 523.25, 0,
    ],
    bass: [220.0, 261.63, 293.66, 261.63, 349.23, 329.63, 246.94, 220.0],
  },
  // 自然科學：未來感電子琴星際探索琶音曲
  science: {
    stepMs: 315,
    melodyWave: 'triangle',
    bassWave: 'sine',
    melody: [
      523.25, 622.25, 783.99, 932.33, 783.99, 622.25, 523.25, 783.99,
      622.25, 783.99, 932.33, 1046.5, 932.33, 783.99, 622.25, 0,
      587.33, 698.46, 880.0, 1046.5, 880.0, 698.46, 587.33, 880.0,
      783.99, 698.46, 622.25, 587.33, 523.25, 0, 783.99, 0,
    ],
    bass: [261.63, 311.13, 392.0, 261.63, 293.66, 349.23, 392.0, 261.63],
  },
  // 關卡模式 1：甜蜜極速競速賽（高能量 D 大調衝刺節拍）
  stage_candy_race: {
    stepMs: 280,
    melodyWave: 'triangle',
    bassWave: 'triangle',
    melody: [
      587.33, 739.99, 880.0, 1174.66, 987.77, 880.0, 739.99, 880.0,
      587.33, 880.0, 987.77, 1174.66, 1108.73, 987.77, 880.0, 0,
      659.25, 783.99, 987.77, 1174.66, 987.77, 880.0, 739.99, 659.25,
      739.99, 880.0, 987.77, 1174.66, 880.0, 739.99, 587.33, 0,
    ],
    bass: [293.66, 369.99, 440.0, 293.66, 329.63, 392.0, 440.0, 293.66],
  },
  // 關卡模式 2：齒輪工廠輸送帶（切分律動機械冒險曲）
  stage_conveyor: {
    stepMs: 270,
    melodyWave: 'square',
    bassWave: 'triangle',
    melody: [
      329.63, 0, 392.0, 493.88, 659.25, 0, 587.33, 493.88,
      329.63, 493.88, 587.33, 659.25, 783.99, 0, 659.25, 0,
      440.0, 0, 523.25, 659.25, 587.33, 493.88, 440.0, 392.0,
      493.88, 587.33, 659.25, 493.88, 392.0, 329.63, 329.63, 0,
    ],
    bass: [164.81, 196.0, 246.94, 196.0, 220.0, 261.63, 246.94, 164.81],
  },
  // 關卡模式 3：蜂巢六角踩格子生存戰（動感閃爍倒數生存旋律）
  stage_hex_survival: {
    stepMs: 260,
    melodyWave: 'triangle',
    bassWave: 'square',
    melody: [
      440.0, 523.25, 659.25, 523.25, 698.46, 659.25, 587.33, 523.25,
      440.0, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 0,
      659.25, 783.99, 880.0, 783.99, 698.46, 659.25, 587.33, 523.25,
      587.33, 659.25, 783.99, 830.61, 880.0, 0, 659.25, 0,
    ],
    bass: [220.0, 261.63, 293.66, 329.63, 349.23, 329.63, 293.66, 220.0],
  },
  // 關卡模式 4：雲端梅花浮島與夢幻島嶼（優美三拍子空中圓舞曲）
  stage_sky_islands: {
    stepMs: 390,
    melodyWave: 'sine',
    bassWave: 'sine',
    melody: [
      523.25, 659.25, 783.99, 1046.5, 783.99, 659.25,
      587.33, 698.46, 880.0, 783.99, 659.25, 523.25,
      440.0, 523.25, 659.25, 880.0, 659.25, 523.25,
      587.33, 783.99, 987.77, 1046.5, 0, 783.99,
    ],
    bass: [261.63, 261.63, 293.66, 293.66, 220.0, 220.0],
  },
  // 關卡模式 5：圓形大轉盤嘉年華舞曲（活潑派對節拍）
  stage_turntable: {
    stepMs: 300,
    melodyWave: 'triangle',
    bassWave: 'sine',
    melody: [
      493.88, 659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 783.99,
      493.88, 587.33, 739.99, 987.77, 880.0, 739.99, 587.33, 0,
      659.25, 783.99, 987.77, 1046.5, 987.77, 880.0, 783.99, 659.25,
      783.99, 880.0, 987.77, 1174.66, 987.77, 783.99, 659.25, 0,
    ],
    bass: [246.94, 329.63, 293.66, 369.99, 329.63, 293.66, 246.94, 329.63],
  },
  // 魔王戰：皇冠激戰英雄進行曲（高張力快速節拍）
  stage_boss: {
    stepMs: 245,
    melodyWave: 'sawtooth',
    bassWave: 'triangle',
    melody: [
      587.33, 587.33, 698.46, 880.0, 783.99, 698.46, 659.25, 587.33,
      523.25, 587.33, 698.46, 880.0, 1046.5, 880.0, 783.99, 0,
      698.46, 783.99, 880.0, 1046.5, 1174.66, 1046.5, 880.0, 698.46,
      880.0, 783.99, 698.46, 659.25, 587.33, 0, 587.33, 0,
    ],
    bass: [293.66, 293.66, 261.63, 261.63, 349.23, 329.63, 293.66, 220.0],
  },
};

// 遊戲音效與背景音樂合成器（Web Audio API）及英語語音朗讀服務（Web Speech API）
class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private speechRate = 0.95;
  private bgmEnabled = true;
  private bgmGain: GainNode | null = null;
  private bgmStepTimer: number | null = null;
  private bgmStepIndex = 0;
  private currentTrackId: BgmTrackId = 'lobby';
  private bgmVolume = 0.22;
  private duckMultiplier = 1;
  private duckRestoreTimer: number | null = null;
  private unlockBound = false;
  private lastStepTimestamp = 0;
  private isPageHidden = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.bindAutoplayUnlock();
      document.addEventListener('visibilitychange', () => {
        this.isPageHidden = document.visibilityState === 'hidden';
        if (!this.ctx) return;
        if (this.isPageHidden) {
          // 切換分頁時僅暫時降為靜音而非鎖死 AudioContext，避免返回分頁被瀏覽器阻擋喚醒
          this.applyEffectiveBgmGain(0.08);
        } else {
          this.applyEffectiveBgmGain(0.22);
          if (this.bgmEnabled) {
            if (this.ctx.state !== 'running') {
              this.bindAutoplayUnlock();
              this.ctx.resume().then(() => this.startBackgroundMusic()).catch(() => {});
            } else {
              this.ensureBgmScheduler();
            }
          }
        }
      });
    }
  }

  /** 送出單取樣靜音脈衝，可靠喚醒 Safari / iOS / Chromium 的 Web Audio 引擎 */
  private primeSilentBuffer(ctx: AudioContext) {
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // 忽略尚未完成啟動時的緩衝異常
    }
  }

  /** 監聽所有常見使用者互動事件，確保第一次點擊或觸控立即穩定開啟背景音樂 */
  private bindAutoplayUnlock() {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const cleanup = () => {
      window.removeEventListener('pointerdown', handleUnlock, true);
      window.removeEventListener('pointerup', handleUnlock, true);
      window.removeEventListener('touchend', handleUnlock, true);
      window.removeEventListener('click', handleUnlock, true);
      window.removeEventListener('keydown', handleUnlock, true);
      this.unlockBound = false;
    };

    const handleUnlock = () => {
      const ctx = this.getContext(true);
      if (!ctx) return;
      this.primeSilentBuffer(ctx);

      const finishUnlock = () => {
        if (this.bgmEnabled) {
          this.startBackgroundMusic();
        }
        if (ctx.state === 'running') {
          cleanup();
        }
      };

      if (ctx.state === 'running') {
        finishUnlock();
      } else {
        ctx.resume().then(finishUnlock).catch(() => {});
      }
    };

    window.addEventListener('pointerdown', handleUnlock, { capture: true, passive: true });
    window.addEventListener('pointerup', handleUnlock, { capture: true, passive: true });
    window.addEventListener('touchend', handleUnlock, { capture: true, passive: true });
    window.addEventListener('click', handleUnlock, { capture: true, passive: true });
    window.addEventListener('keydown', handleUnlock, { capture: true, passive: true });
  }

  setConfig(sfxEnabled: boolean, speechRate = 0.95, bgmEnabled = this.bgmEnabled, bgmVolume = 0.22) {
    this.sfxEnabled = sfxEnabled;
    this.speechRate = speechRate;
    this.setBgmVolume(bgmVolume);
    this.setBgmEnabled(bgmEnabled);
  }

  setBgmEnabled(enabled: boolean) {
    this.bgmEnabled = enabled;
    if (!enabled) {
      this.stopBackgroundMusic();
      return;
    }
    this.bindAutoplayUnlock();
    this.startBackgroundMusic();
  }

  setBgmVolume(volume: number) {
    this.bgmVolume = Math.max(0, Math.min(0.4, volume));
    this.applyEffectiveBgmGain(0.2);
  }

  /** 即時切換目前場景或關卡專屬配樂曲風並重設節拍速率 */
  setBgmTrack(trackId: BgmTrackId) {
    if (this.currentTrackId === trackId) return;
    this.currentTrackId = trackId;
    this.bgmStepIndex = 0;
    if (!this.bgmEnabled) return;
    if (this.bgmStepTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmStepTimer);
      this.bgmStepTimer = null;
    }
    this.startBackgroundMusic();
  }

  private applyEffectiveBgmGain(timeConstant = 0.15) {
    if (this.bgmGain && this.ctx) {
      const target = this.isPageHidden || !this.bgmEnabled ? 0 : this.bgmVolume * this.duckMultiplier;
      this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, timeConstant);
    }
  }

  /** 確保音樂排程器啟動，在互動或網頁一開始即可循環演奏柔和旋律 */
  private ensureBgmScheduler() {
    if (!this.bgmEnabled || typeof window === 'undefined') return;
    if (this.bgmStepTimer === null || !this.bgmGain) {
      this.startBackgroundMusic();
    }
  }

  private playMelodyStep() {
    if (!this.bgmEnabled || this.isPageHidden || !this.ctx || !this.bgmGain) return;
    if (this.ctx.state !== 'running') return;
    const track = BGM_TRACKS[this.currentTrackId] || BGM_TRACKS.lobby;
    const nowMs = Date.now();
    if (nowMs - this.lastStepTimestamp < Math.max(110, track.stepMs * 0.45)) return;
    this.lastStepTimestamp = nowMs;

    const now = this.ctx.currentTime;
    const step = this.bgmStepIndex % track.melody.length;
    const melodyFreq = track.melody[step];
    const leadPeak = track.melodyWave === 'sawtooth' ? 0.22 : track.melodyWave === 'square' ? 0.26 : 0.48;

    // 依曲風合成對應音色主旋律音符
    if (melodyFreq > 0) {
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = track.melodyWave;
      osc.frequency.setValueAtTime(melodyFreq, now);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(leadPeak, now + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.45, track.stepMs * 0.00115));
      osc.connect(noteGain);
      noteGain.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + 0.48);
    }

    // 依每 3 拍或每 4 拍搭配對應節拍之暖和低音伴奏
    const bassInterval = this.currentTrackId === 'stage_sky_islands' ? 3 : 4;
    if (step % bassInterval === 0) {
      const bassFreq = track.bass[Math.floor(step / bassInterval) % track.bass.length];
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = track.bassWave;
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.0001, now);
      bassGain.gain.linearRampToValueAtTime(track.bassWave === 'square' ? 0.16 : 0.36, now + 0.045);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      bassOsc.connect(bassGain);
      bassGain.connect(this.bgmGain);
      bassOsc.start(now);
      bassOsc.stop(now + 1.3);
    }

    this.bgmStepIndex = (this.bgmStepIndex + 1) % track.melody.length;
  }

  private startBackgroundMusic() {
    if (!this.bgmEnabled || typeof window === 'undefined') return;
    const ctx = this.getContext(false);
    if (!ctx) return;
    const track = BGM_TRACKS[this.currentTrackId] || BGM_TRACKS.lobby;

    if (!this.bgmGain) {
      const master = ctx.createGain();
      master.gain.value = this.isPageHidden ? 0 : this.bgmVolume * this.duckMultiplier;
      master.connect(ctx.destination);
      this.bgmGain = master;
    }

    if (this.bgmStepTimer === null) {
      this.bgmStepTimer = window.setInterval(() => this.playMelodyStep(), track.stepMs);
    }
    if (ctx.state === 'running') {
      this.playMelodyStep();
    } else {
      this.bindAutoplayUnlock();
    }
  }

  private stopBackgroundMusic() {
    if (this.bgmStepTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmStepTimer);
      this.bgmStepTimer = null;
    }
    if (this.bgmGain) {
      try {
        this.bgmGain.disconnect();
      } catch {
        // 忽略已中斷節點的例外
      }
      this.bgmGain = null;
    }
  }

  private getContext(fromUserGesture = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state !== 'running') {
      this.bindAutoplayUnlock();
      if (fromUserGesture) {
        this.ctx
          .resume()
          .then(() => {
            if (this.bgmEnabled) this.startBackgroundMusic();
          })
          .catch(() => {});
      }
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.12, delay = 0) {
    const ctx = this.getContext(true);
    if (!ctx || !this.sfxEnabled) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(620, 0.08, 'triangle', 0.09);
  }

  playJump() {
    const ctx = this.getContext(true);
    if (!ctx || !this.sfxEnabled) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.12, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.13, 0.18);
  }

  playWrong() {
    this.playTone(310, 0.15, 'sawtooth', 0.07, 0);
    this.playTone(240, 0.22, 'sawtooth', 0.07, 0.12);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.13, idx * 0.1);
    });
  }

  playCoin() {
    this.playTone(987.77, 0.08, 'sine', 0.11, 0);
    this.playTone(1318.51, 0.18, 'sine', 0.11, 0.07);
  }

  /** 走入不同科目大廳或夢幻島嶼傳送門時的專屬奇幻進場和弦 */
  playPortalTransition(target: SubjectId | 'island' | 'map') {
    const portalMotifs: Record<SubjectId | 'island' | 'map', { notes: number[]; wave: OscillatorType }> = {
      chinese: { notes: [523.25, 659.25, 783.99, 1046.5], wave: 'triangle' },
      english: { notes: [392.0, 493.88, 587.33, 783.99], wave: 'triangle' },
      math: { notes: [523.25, 698.46, 880.0, 1174.66], wave: 'sine' },
      social: { notes: [440.0, 523.25, 659.25, 880.0], wave: 'sine' },
      science: { notes: [523.25, 622.25, 783.99, 1046.5], wave: 'triangle' },
      island: { notes: [493.88, 659.25, 783.99, 987.77], wave: 'sine' },
      map: { notes: [587.33, 739.99, 880.0, 1174.66], wave: 'triangle' },
    };
    const m = portalMotifs[target] || portalMotifs.map;
    m.notes.forEach((f, idx) => {
      this.playTone(f, 0.18, m.wave, 0.11, idx * 0.065);
    });
  }

  /** 進入每一道獨立關卡（依科目、章節順序與蛋仔玩法模式）播放獨特開場進場音效 */
  playStageIntroCue(subjectId: SubjectId, unitOrder: number, layoutStyle: EggyLayoutStyle, isBoss = false) {
    // 依關卡順序微幅移調，讓第 1~6 章節每一關都有專屬起始音階
    const semitoneOffsets = [0, 2, 4, 5, 7, 9];
    const ratio = Math.pow(2, semitoneOffsets[(Math.max(1, unitOrder) - 1) % semitoneOffsets.length] / 12);

    if (isBoss) {
      [293.66, 349.23, 440.0, 587.33, 880.0].forEach((f, i) => {
        this.playTone(f, 0.24, 'sawtooth', 0.075, i * 0.08);
      });
      return;
    }

    const patternByLayout: Record<EggyLayoutStyle, { base: number[]; wave: OscillatorType; gap: number }> = {
      candy_race: { base: [523.25, 659.25, 783.99, 1046.5], wave: 'triangle', gap: 0.07 },
      factory_conveyor: { base: [329.63, 493.88, 659.25, 783.99], wave: 'square', gap: 0.065 },
      hex_survival: { base: [440.0, 523.25, 659.25, 880.0], wave: 'triangle', gap: 0.06 },
      island_zigzag: { base: [392.0, 523.25, 659.25, 987.77], wave: 'sine', gap: 0.085 },
      circular_turntable: { base: [493.88, 659.25, 783.99, 1174.66], wave: 'triangle', gap: 0.075 },
    };

    const p = patternByLayout[layoutStyle] || patternByLayout.candy_race;
    const subBias = subjectId === 'math' ? 1.06 : subjectId === 'science' ? 1.12 : subjectId === 'chinese' ? 0.94 : 1;
    const wave = subjectId === 'math' || subjectId === 'social' ? 'sine' : p.wave;

    p.base.forEach((f, idx) => {
      const pitch = Math.min(1800, f * ratio * subBias);
      this.playTone(pitch, 0.2, wave, wave === 'square' ? 0.07 : 0.12, idx * p.gap);
    });
  }

  /** 走到蛋仔關卡內第 N 座題目台觸發挑戰時的遞升專屬啟動音效 */
  playStageCheckpointCue(stageIdx: number, isBoss = false) {
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const root = scale[stageIdx % scale.length];
    if (isBoss) {
      this.playTone(root * 0.75, 0.14, 'sawtooth', 0.07, 0);
      this.playTone(root, 0.22, 'triangle', 0.12, 0.07);
      return;
    }
    this.playTone(root, 0.11, 'triangle', 0.11, 0);
    this.playTone(root * 1.25, 0.14, 'triangle', 0.12, 0.06);
    this.playTone(root * 1.5, 0.2, 'sine', 0.12, 0.12);
  }

  /** 立即停止正在播放的英語朗讀語音並恢復背景音樂音量 */
  stopEnglishSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // 忽略部分瀏覽器語音模組例外
      }
      if (this.duckRestoreTimer !== null) {
        window.clearTimeout(this.duckRestoreTimer);
        this.duckRestoreTimer = null;
      }
    }
    this.duckMultiplier = 1;
    this.applyEffectiveBgmGain(0.2);
  }

  /**
   * 使用瀏覽器內建語音合成朗讀英文，不代表教材原版錄音。
   * 回傳 false 代表目前環境無法啟動語音；非取消類錯誤會呼叫 onError。
   */
  speakEnglish(text: string, onError?: () => void): boolean {
    const normalizedText = text.trim();
    if (!normalizedText || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onError?.();
      return false;
    }

    let restoreGain: () => void = () => {};
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      this.duckMultiplier = 0.3;
      this.applyEffectiveBgmGain(0.08);
      if (this.duckRestoreTimer !== null) {
        window.clearTimeout(this.duckRestoreTimer);
        this.duckRestoreTimer = null;
      }

      const utter = new SpeechSynthesisUtterance(normalizedText);
      utter.lang = 'en-US';
      utter.rate = this.speechRate;
      utter.pitch = 1;
      const voices = window.speechSynthesis.getVoices();
      // 優先使用美式英文；若系統未提供，使用其他英文語音，避免落到非英文預設聲線。
      const enVoice = voices.find((voice) => voice.lang.toLowerCase() === 'en-us')
        || voices.find((voice) => voice.lang.toLowerCase().startsWith('en-'));
      if (enVoice) utter.voice = enVoice;

      restoreGain = () => {
        if (this.duckRestoreTimer !== null) {
          window.clearTimeout(this.duckRestoreTimer);
          this.duckRestoreTimer = null;
        }
        this.duckMultiplier = 1;
        this.applyEffectiveBgmGain(0.3);
      };
      utter.onend = restoreGain;
      utter.onerror = (event) => {
        restoreGain();
        if (event.error !== 'canceled' && event.error !== 'interrupted') onError?.();
      };
      // 只作背景音量保護，不中斷語音；長音檔也不會因此被截斷。
      this.duckRestoreTimer = window.setTimeout(restoreGain, 30000);

      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      restoreGain();
      onError?.();
      return false;
    }
  }
}

export const SoundService = new SoundEngine();
