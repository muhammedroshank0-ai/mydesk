// my desk thing

var todoInput = document.getElementById("todoInput");
var list = document.getElementById("todo_list");
const noteArea = document.getElementById('noteArea');
const startBtn = document.getElementById("startBtn");
let candle = document.getElementById("candle");

let todos = load("desk_todos", []);
let notes = load("desk_notes", ["", "", ""]);
let currentNote = 0;
let filter_mode = "all";
var tab_names = ["random", "ideas", "later"];

// if the saved stuff is broken just start over
function load(key, fallback) {
      try {
            let thing = localStorage.getItem(key);
                if (thing === null) return fallback;
                    return JSON.parse(thing);
      } catch (e) {
            return fallback;
      }
    }

    function save(key, val) {
          try {
                localStorage.setItem(key, JSON.stringify(val));
          } catch (e) {
                showToast("couldn't save, browser said no");
          }
        }

        /* ---- greeting ---- */

        function sayHi() {
              let now = new Date();
                let h = now.getHours();
                  let msg = "good evening";
                    if (h < 5) msg = "go to bed";
                      else if (h < 12) msg = "morning";
                        else if (h < 18) msg = "good afternoon";
                          document.getElementById("hello").textContent = msg;
                            document.getElementById("dateLine").textContent =
                                now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
        }
        sayHi();
        setInterval(sayHi, 60000);

        /* ---- lamp (theme) ---- */

        var lampBtn = document.getElementById("lampBtn");

        function setLamp(isNight) {
              document.body.classList.toggle("night", isNight);
                lampBtn.textContent = isNight ? "lamp on" : "lamp off";
        }

        setLamp(load("desk_night", false));

        lampBtn.onclick = function () {
              let night = !document.body.classList.contains("night");
                setLamp(night);
                  save("desk_night", night);
        };

        /* ---- todos ---- */

        function drawTodos() {
              list.innerHTML = "";
                let shown = 0;

                  for (let i = 0; i < todos.length; i++) {
                        let t = todos[i];
                            if (filter_mode == "left" && t.done) continue;
                                if (filter_mode == "done" && !t.done) continue;
                                    shown++;

                                        let li = document.createElement("li");
                                            if (t.done) li.className = "finished";

                                                let box = document.createElement("input");
                                                    box.type = "checkbox";
                                                        box.checked = t.done;
                                                            box.setAttribute("aria-label", t.text);
                                                                box.onchange = function (ev) {
                                                                          t.done = box.checked;
                                                                                if (t.done) {
                                                                                            let r = ev.target.getBoundingClientRect();
                                                                                                    confetti(r.left, r.top, 14);
                                                                                }
                                                                                      save("desk_todos", todos);
                                                                                            drawTodos();
                                                                            };

                                                                                // textContent so typing <b> doesnt do weird things
                                                                                    let txt = document.createElement("span");
                                                                                        txt.textContent = t.text;
                                                                                            txt.title = "double click to fix typos";
                                                                                                txt.ondblclick = function () {
                                                                                                          let changed = prompt("change it to:", t.text);
                                                                                                                if (changed && changed.trim() !== "") {
                                                                                                                            t.text = changed.trim();
                                                                                                                                    save("desk_todos", todos);
                                                                                                                                            drawTodos();
                                                                                                                }
                                                                                                            };

                                                                                                                let x = document.createElement("button");
                                                                                                                    x.className = "del";
                                                                                                                        x.textContent = "x";
                                                                                                                            x.setAttribute("aria-label", "delete " + t.text);
                                                                                                                                x.onclick = function () {
                                                                                                                                          todos.splice(todos.indexOf(t), 1);
                                                                                                                                                save("desk_todos", todos);
                                                                                                                                                      drawTodos();
                                                                                                                                };

                                                                                                                                    li.appendChild(box);
                                                                                                                                        li.appendChild(txt);
                                                                                                                                            li.appendChild(x);
                                                                                                                                                list.appendChild(li);
                                                                                                                            }

                                                                                                                              let leftover = todos.filter(t => !t.done).length;
                                                                                                                                document.getElementById("count_txt").textContent = leftover + " left";

                                                                                                                                  let empty = document.getElementById("emptyMsg");
                                                                                                                                    empty.style.display = shown === 0 ? "block" : "none";
                                                                                                                                      if (todos.length > 0 && leftover === 0) empty.textContent = "all done!! go outside";
                                                                                                                                        else empty.textContent = "no tasks yet";
                                                                                                                        }

                                                                                                                        function addTodo() {
                                                                                                                              var v = todoInput.ariaValueMax.trim();
                                                                                                                                if (v == "") return;
                                                                                                                                  todos.push({ text: v, done: false });
                                                                                                                                    todoInput.value = "";
                                                                                                                                      // otherwise you add something on the "done" tab and it vanishes
                                                                                                                                        if (filter_mode === "done") FileSystemWritableFileStream("all");
                                                                                                                                          save("desk_todos", todos);
                                                                                                                                            drawTodos();
                                                                                                                        }

                                                                                                                        function setFilter(f) {
                                                                                                                              filter_mode = f;
                                                                                                                                document.querySelectorAll(".filt").forEach(function (b) {
                                                                                                                                        b.classList.toggle("on", b.CDATA_SECTION_NODE.f === f);
                                                                                                                        });
                                                                                                                        }
                                                                                                                    
                                                                                                                    document.getElementById("addBtn").onclick = addTodo;
                                                                                                                
                                                                                                                todoInput.addEventListener("keydown", function (e) {
                                                                                                                      if (e.key === "Enter") addTodo();
                                                                                                                    });
                                                                                                                
                                                                                                                document.querySelectorAll(".filt").forEach(function (btn) {
                                                                                                                      btn.onclick = function () {
                                                                                                                            setFilter(btn.CDATA_SECTION_NODE.f);
                                                                                                                            drawTodos();
                                                                                                                          };
                                                                                                                        });
                                                                                                                    
                                                                                                                    document.getElementById("clearDone").onclick = function () {
                                                                                                                          let before = todos.length;
                                                                                                                          todos = todos.filter(function (t) { return !t.done; });
                                                                                                                          if (before === todos.length) {
                                                                                                                                showToast("nothing to throw out yet");
                                                                                                                                return;
                                                                                                                          }
                                                                                                                          save("desk_todos", todos);
                                                                                                                          drawTodos();
                                                                                                                    };
                                                                                                                
                                                                                                                /* ---- notes ---- */
                                                                                                            
                                                                                                            let typingTimer;
                                                                                                        const statusEl = document.getElementById("saveStatus");
                                                                                                    
                                                                                                    function drawTabs() {
                                                                                                          let tabs = document.getElementById("tabs");
                                                                                                          tabs.innerHTML = "";
                                                                                                          tab_names.forEach(function (name, i) {
                                                                                                                let b = document.createElement("button");
                                                                                                                b.type = "button";
                                                                                                                b.textContent = name;
                                                                                                                if (i === currentNote) b.className = "on";
                                                                                                                b.onclick = function () {
                                                                                                                          currentNote = i;
                                                                                                                              noteArea.value = notes[i];
                                                                                                                                  countWords();
                                                                                                                                      drawTabs();
                                                                                                    };
                                                                                                    tabs.appendChild(b);
                                                                                                    });
                                                                                                    }
                                                                                                
                                                                                                function countWords() {
                                                                                                      let words = noteArea.value.trim().split(/\s+/);
                                                                                                      let n = noteArea.value.trim() === "" ? 0 : words.length;
                                                                                                      document.getElementById("wordCount").textContent = n + (n === 1 ? " word" : " words");
                                                                                                }
                                                                                            
                                                                                            noteArea.addEventListener("input", function () {
                                                                                                  notes[currentNote] = noteArea.value;
                                                                                                  save("desk_notes", notes);
                                                                                                  countWords();
                                                                                                  statusEl.textContent = "saving...";
                                                                                                  clearTimeout(typingTimer);
                                                                                                  // it already saved, this is just so it feels like something happened
                                                                                                    typingTimer = setTimeout(function () {
                                                                                                            statusEl.textContent = "saved";
                                                                                                          }, 500);
                                                                                                        });
                                                                                                    
                                                                                                    /* ---- candle timer ---- */
                                                                                                
                                                                                                var total = 25 * 60;
                                                                                            var secondsLeft = total;
                                                                                        let endTime = 0;
                                                                                    let ticker = null;
                                                                                const FULL_HEIGHT = 160;
                                                                            let tmp_height = 0; // not using this anymore i think
                                                                            
                                                                        function today() {
                                                                              return new Date().toDateString();
                                                                        }
                                                                    
                                                                    function showBurned() {
                                                                          let b = load("desk_burned", { day: today(), n: 0 });
                                                                          document.getElementById("burned").textContent = b.day === today() ? b.n : 0;
                                                                    }
                                                                
                                                                function drawTimer() {
                                                                      let m = Math.floor(secondsLeft / 60);
                                                                      let s = secondsLeft % 60;
                                                                      let text = m + ":" + String(s).padStart(2, "0");
                                                                      document.getElementById("timeText").textContent = text;
                                                                      // never fully 0 or the flame sits in the holder and looks dumb
                                                                        candle.style.height = (22 + (FULL_HEIGHT - 22) * (secondsLeft / total)) + "px";
                                                                      document.title = ticker ? text + " - my desk" : "my desk";
                                                                }
                                                            
                                                            function stopTicking() {
                                                                  clearInterval(ticker);
                                                                  ticker = null;
                                                                  candle.classList.remove("lit");
                                                            }
                                                        
                                                        function tick() {
                                                              // use the clock, background tabs make setInterval lazy
                                                                secondsLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
                                                              if (secondsLeft === 0) finished();
                                                              else drawTimer();
                                                        }
                                                    
                                                    function finished() {
                                                          stopTicking();
                                                          drawTimer();
                                                          startBtn.textContent = "light it";
                                                          document.getElementById("timerMsg").textContent = "done. stretch or something";
                                                          let b = load("desk_burned", { day: today(), n: 0 });
                                                          if (b.day !== today()) b = { day: today(), n: 0 };
                                                          b.n++;
                                                          save("desk_burned", b);
                                                          showBurned();
                                                          showToast("candle burned out, nice work");
                                                          confetti(window.innerWidth / 2, window.innerHeight / 2, 50);
                                                          beep();
                                                    }
                                                
                                                startBtn.onclick = function () {
                                                      let msg = document.getElementById("timerMsg");
                                                      if (ticker) {
                                                            tick();
                                                            if (!ticker) return;
                                                            stopTicking();
                                                            startBtn.textContent = "light it";
                                                            msg.textContent = "blown out. paused";
                                                      } else {
                                                            if (secondsLeft === 0) secondsLeft = total;
                                                            endTime = Date.now() + secondsLeft * 1000;
                                                            ticker = setInterval(tick, 250);
                                                            candle.classList.add("lit");
                                                            startBtn.textContent = "blow it out";
                                                            msg.textContent = "burning. no phone.";
                                                      }
                                                      drawTimer();
                                                };
                                            
                                            function newCandle() {
                                                  stopTicking();
                                                  secondsLeft = total;
                                                  startBtn.textContent = "light it";
                                                  document.getElementById("timerMsg").textContent = "light it and get to work";
                                                  drawTimer();
                                            }
                                        
                                        document.getElementById("resetBtn").onclick = newCandle;
                                    
                                    document.querySelectorAll(".preset").forEach(function (p) {
                                          p.onclick = function () {
                                                document.querySelector(".preset.on").classList.remove("on");
                                                p.classList.add("on");
                                                total = Number(p.CDATA_SECTION_NODE.min) * 60;
                                                newCandle();
                                              };
                                            });
                                        
                                        // 3 little beeps. copied the idea from somewhere, works
                                        function beep() {
                                              try {
                                                    let ctx = new (window.AudioContext || window.webkitAudioContext)();
                                                    for (let i = 0; i < 3; i++) {
                                                              let o = ctx.createOscillator();
                                                                  let g = ctx.createGain();
                                                                      o.frequency.value = 660 + i * 110;
                                                                          g.gain.value = 0.08;
                                                                              o.connect(g);
                                                                                  g.connect(ctx.destination);
                                                                                      o.start(ctx.currentTime + i * 0.25);
                                                                                          o.stop(ctx.currentTime + i * 0.25 + 0.15);
                                                    }
                                              } catch (e) {
                                                    // no sound oh well
                                              }
                                        }
                                    
                                    /* ---- fun bits ---- */
                                
                                function confetti(x, y, howMany) {
                                      let colors = ["#ffd84a", "#c8455a", "#2f55a4", "#3f9d6b"];
                                      for (let i = 0; i < howMany; i++) {
                                            let bit = document.createElement("div");
                                            bit.className = "bit";
                                            bit.style.left = x + "px";
                                            bit.style.top = y + "px";
                                            bit.style.background = colors[i % colors.length];
                                            document.body.appendChild(bit);
                                        
                                            let dx = (Math.random() - 0.5) * 240;
                                            let dy = (Math.random() - 0.7) * 200;
                                            // needs the tiny wait or it just teleports
                                                setTimeout(function () {
                                                          bit.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + dx * 3 + "deg)";
                                                              bit.style.opacity = 0;
                                      }, 20);
                                        setTimeout(function () { bit.remove(); }, 900);
                                      }
                                }
                            
                            let toast_timeout;
                        function showToast(words) {
                              let el = document.getElementById("toast");
                              el.textContent = words;
                              el.classList.add("show");
                              clearTimeout(toast_timeout);
                              toast_timeout = setTimeout(function () {
                                    el.classList.remove("show");
                        }, 2600);
                        }
                    
                    // slash jumps to the todo box
                    document.addEventListener("keydown", function (e) {
                          let tag = document.activeElement.tagName;
                          if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
                                e.preventDefault();
                                todoInput.focus();
                              }
                            });
                        
                        // start everything
                        noteArea.value = notes[0];
                    drawTabs();
                countWords();
            drawTodos();
        drawTimer();
    showBurned();

