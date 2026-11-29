import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Plus, Trash2, CheckCircle2, Moon, Sun, Music, Clock, ListTodo } from 'lucide-react';
import { soundEngine } from './audio';

export default function App() {
  // Timer States
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('focus'); // focus, shortBreak, longBreak
  const [theme, setTheme] = useState('forest'); // forest, dusk
  
  // Tasks
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('next_time_tasks');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Plan daily study roadmap', completed: false },
      { id: 2, text: 'Deep focus work session', completed: false }
    ];
  });
  const [newTaskText, setNewTaskText] = useState('');

  // Audio Mixer States
  const [masterVol, setMasterVol] = useState(0.7);
  const [tracks, setTracks] = useState({
    rain: { active: false, vol: 0.5, name: 'Gentle Rain' },
    birds: { active: false, vol: 0.4, name: 'Forest Birds' },
    stream: { active: false, vol: 0.5, name: 'Rural Stream' },
    wind: { active: false, vol: 0.3, name: 'Pine Wind' },
    crickets: { active: false, vol: 0.4, name: 'Night Crickets' }
  });

  // Save tasks to local storage
  useEffect(() => {
    localStorage.setItem('next_time_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Timer Countdown Effect
  useEffect(() => {
    let timer;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      soundEngine.playChime();
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  const switchMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    if (newMode === 'focus') setTimeLeft(25 * 60);
    if (newMode === 'shortBreak') setTimeLeft(5 * 60);
    if (newMode === 'longBreak') setTimeLeft(15 * 60);
  };

  const toggleTimer = () => setIsRunning(!isRunning);
  
  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'focus') setTimeLeft(25 * 60);
    if (mode === 'shortBreak') setTimeLeft(5 * 60);
    if (mode === 'longBreak') setTimeLeft(15 * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Audio Handler
  const toggleTrack = (id) => {
    const track = tracks[id];
    const newActive = !track.active;
    setTracks(prev => ({ ...prev, [id]: { ...prev[id], active: newActive } }));
    
    if (newActive) {
      soundEngine.startTrack(id, id, track.vol);
    } else {
      soundEngine.stopTrack(id);
    }
  };

  const handleVolumeChange = (id, vol) => {
    setTracks(prev => ({ ...prev, [id]: { ...prev[id], vol } }));
    if (tracks[id].active) {
      soundEngine.setVolume(id, vol);
    }
  };

  const handleMasterVol = (vol) => {
    setMasterVol(vol);
    soundEngine.setMasterVolume(vol);
  };

  // Tasks Handler
  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTaskText, completed: false }]);
    setNewTaskText('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${theme === 'forest' ? 'bg-emerald-950 text-emerald-50' : 'bg-slate-950 text-slate-100'} p-4 md:p-8 flex flex-col items-center`}>
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-8 bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
            <Clock className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">NextTime</h1>
            <p className="text-xs text-stone-400">Immersive Nature Pomodoro</p>
          </div>
        </div>
        <button 
          onClick={() => setTheme(theme === 'forest' ? 'dusk' : 'forest')}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center gap-2 text-sm font-medium"
        >
          {theme === 'forest' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          <span className="hidden sm:inline">{theme === 'forest' ? 'Forest Dawn' : 'Dusk Village'}</span>
        </button>
      </header>

      {/* Main Grid */}
      <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left / Main Section: Timer */}
        <section className="md:col-span-2 flex flex-col items-center bg-black/20 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
          {/* Mode switch tabs */}
          <div className="flex bg-black/30 p-1.5 rounded-2xl mb-8 border border-white/5">
            <button 
              onClick={() => switchMode('focus')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${mode === 'focus' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-400 hover:text-white'}`}
            >
              Focus (25m)
            </button>
            <button 
              onClick={() => switchMode('shortBreak')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${mode === 'shortBreak' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-400 hover:text-white'}`}
            >
              Short Break (5m)
            </button>
            <button 
              onClick={() => switchMode('longBreak')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${mode === 'longBreak' ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-400 hover:text-white'}`}
            >
              Long Break (15m)
            </button>
          </div>

          {/* Circle Timer Display */}
          <div className="relative flex items-center justify-center my-6">
            <div className="w-64 h-64 md:w-72 md:h-72 rounded-full border-4 border-white/10 flex flex-col items-center justify-center bg-white/5 shadow-inner">
              <span className="text-5xl md:text-6xl font-black tracking-wider mb-2">{formatTime(timeLeft)}</span>
              <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                {isRunning ? (mode === 'focus' ? 'Deep Work' : 'Relaxing') : 'Paused'}
              </span>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center gap-4 mt-4">
            <button 
              onClick={toggleTimer}
              className={`px-8 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-xl transition transform active:scale-95 ${isRunning ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              {isRunning ? 'Pause Timer' : 'Start Focus'}
            </button>
            <button 
              onClick={resetTimer}
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition text-stone-300 hover:text-white"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* Right Section: Tasks & Sound Mixer */}
        <div className="flex flex-col gap-6">
          
          {/* Audio Mixer Widget */}
          <section className="bg-black/20 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-emerald-400" />
                <h2 className="font-bold text-base">Nature Soundscape</h2>
              </div>
              <div className="flex items-center gap-2">
                {masterVol > 0 ? <Volume2 className="w-4 h-4 text-stone-400" /> : <VolumeX className="w-4 h-4 text-stone-400" />}
                <input 
                  type="range" min="0" max="1" step="0.05" value={masterVol}
                  onChange={(e) => handleMasterVol(parseFloat(e.target.value))}
                  className="w-16 accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-3">
              {Object.entries(tracks).map(([id, track]) => (
                <div key={id} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => toggleTrack(id)}
                      className={`text-sm font-medium px-3 py-1.5 rounded-xl transition ${track.active ? 'bg-emerald-600 text-white shadow' : 'bg-white/5 text-stone-300 hover:bg-white/10'}`}
                    >
                      {track.name}
                    </button>
                    <span className="text-xs text-stone-400 font-mono">{Math.round(track.vol * 100)}%</span>
                  </div>
                  {track.active && (
                    <input 
                      type="range" min="0" max="1" step="0.05" value={track.vol}
                      onChange={(e) => handleVolumeChange(id, parseFloat(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-white/10 rounded-lg"
                    />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Task Tracker Widget */}
          <section className="bg-black/20 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-xl flex-1 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <ListTodo className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-base">Focus Tasks</h2>
            </div>

            <form onSubmit={addTask} className="flex gap-2 mb-4">
              <input 
                type="text" placeholder="Add a new task..." value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 transition"
              />
              <button type="submit" className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition shadow">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2 overflow-y-auto max-h-48 pr-1">
              {tasks.length === 0 ? (
                <p className="text-xs text-stone-400 text-center py-4">No tasks yet. Add one above!</p>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 group hover:border-white/10 transition">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <button onClick={() => toggleTask(task.id)} className={`w-5 h-5 rounded-lg border flex items-center justify-center transition ${task.completed ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-white/30 hover:border-emerald-400'}`}>
                        {task.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      <span className={`text-sm truncate ${task.completed ? 'line-through text-stone-500' : 'text-stone-200'}`}>{task.text}</span>
                    </div>
                    <button onClick={() => deleteTask(task.id)} className="text-stone-500 hover:text-red-400 transition opacity-0 group-hover:opacity-100 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 text-xs text-stone-500 text-center">
        NextTime • Immersive Nature Pomodoro & Soundscape Generator
      </footer>
    </div>
  );
}
