// THE STICKERS AND ICONS you can put on a slide. Drawn here, so they need no internet. To add one: one more line.
(function () {
  // drawn as thin lines on a field of 24 x 24
  const ICONS = {
    star: ["Star", "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z"],
    heart: ["Heart", "M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"],
    spark: ["Sparkle", "M11 4l1.9 5.6L18.5 11.5l-5.6 1.9L11 19l-1.9-5.6L3.5 11.5l5.6-1.9zM18.5 3v4M16.5 5h4"],
    bulb: ["Idea", "M9 17.5h6M10 20.5h4M8.7 14.5a6 6 0 1 1 6.6 0c-.5.5-.8 1.2-.8 2h-5c0-.8-.3-1.5-.8-2z"],
    brain: ["Brain", "M12 5.5a3 3 0 0 0-5.6-.8A3.2 3.2 0 0 0 4 9.5a3.5 3.5 0 0 0 .3 5.4A3.3 3.3 0 0 0 8.5 19.3 2.6 2.6 0 0 0 12 18zM12 5.5a3 3 0 0 1 5.6-.8A3.2 3.2 0 0 1 20 9.5a3.5 3.5 0 0 1-.3 5.4 3.3 3.3 0 0 1-4.2 4.4A2.6 2.6 0 0 1 12 18zM8 9.5c1.2 0 2 .8 2 2M16 9.5c-1.2 0-2 .8-2 2"],
    book: ["Book", "M12 6.5C10 5 7 4.5 3.5 4.8v13c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7v-13C17 4.5 14 5 12 6.5zM12 6.5v13"],
    cap: ["Learning", "M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 11.5v4.8c1.5 1.4 3.4 2 5.5 2s4-.6 5.5-2v-4.8M21.5 9.5v5.5"],
    tool: ["Build", "M14.5 6.5a4.5 4.5 0 0 1 5.7-2.2l-2.9 2.9 1.5 1.5 2.9-2.9a4.5 4.5 0 0 1-6 5.7l-8 8a2 2 0 0 1-3-3l8-8a4.5 4.5 0 0 1 1.8-2z"],
    rocket: ["Rocket", "M9 15l-3-3c1.5-4.5 5-8.5 13-8.5 0 8-4 11.5-8.5 13zM9.5 9.5L5 10l-2 3 3.5-.5M14.5 14.5L14 19l-3 2 .5-3.5M5.5 16c-1.5.8-2 3-2 4.5 1.5 0 3.7-.5 4.5-2M14.5 8.5h.01"],
    chat: ["Chat", "M4 5h16v11H11l-4.5 4v-4H4zM8 9h8M8 12h5"],
    question: ["Question", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 16.5h.01"],
    check: ["Check", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.3l2.8 2.7L16 9.5"],
    warning: ["Careful", "M12 4L2.5 20h19zM12 10v4.5M12 17.3h.01"],
    clock: ["Clock", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5.3l3.5 2"],
    calendar: ["Calendar", "M4 5.5h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6"],
    mail: ["Email", "M3 5.5h18v13H3zM3 6.5l9 7 9-7"],
    search: ["Search", "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3L21 21"],
    lock: ["Lock", "M5 11h14v9.5H5zM8 11V8a4 4 0 0 1 8 0v3M12 15v2"],
    money: ["Money", "M3 6.5h18v11H3zM12 14.7a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4zM6 9.5v.01M18 14.5v.01"],
    plane: ["Travel", "M21 4L3 11l6 3 3 6zM9 14l5-4.5"],
    pin: ["Place", "M12 21.5S5 15.3 5 10a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
    food: ["Food", "M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14h-2.5V8c0-3 1-5 2.5-5z"],
    coffee: ["Coffee", "M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.5h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12.5 3v3"],
    image: ["Picture", "M3.5 4.5h17v15h-17zM4 16.5l4.5-4.5 4 4 3-3 4.5 4.5M15.5 9h.01"],
    video: ["Video", "M3 6h12.5v12H3zM15.5 10.5L21 7.5v9l-5.5-3"],
    web: ["Website", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9S9 6 12 3z"],
    code: ["Code", "M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"],
    gift: ["Free", "M4 11h16v9.5H4zM3 7.5h18V11H3zM12 7.5v13M12 7.5C10 3 5.5 3.5 6.5 7.5M12 7.5c2-4.5 6.5-4 5.5 0"]
  };
  // with words on it. text = the words you start with, w x h = its size on a slide, tilt = how much it leans
  const spikes = (n, r1, r2) => { let p = ""; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n, r = i % 2 ? r2 : r1; p += (i ? "L" : "M") + (120 + r * Math.sin(a)).toFixed(1) + " " + (120 - r * Math.cos(a)).toFixed(1); } return p + "Z"; };
  const STICKERS = {
    burst: {name: "Star badge", text: "Hot tip", w: 240, h: 240, tilt: 8, path: spikes(16, 118, 101), room: [152, 120]},
    dot: {name: "Round badge", text: "Free", w: 210, h: 210, tilt: -8, path: "M105 2a103 103 0 1 1 0 206 103 103 0 0 1 0-206z", room: [150, 118]},
    pill: {name: "Pill", text: "My favorite", w: 330, h: 88, tilt: -4, path: "M44 2h242a42 42 0 0 1 0 84H44a42 42 0 0 1 0-84z", room: [270, 60]},
    tape: {name: "Tape", text: "Start here", w: 330, h: 88, tilt: 3, path: "M4 4l322 0-9 13 9 13-9 14 9 14-9 13 9 13H4l9-13-9-13 9-14-9-14 9-13z", room: [276, 62]},
    bubble: {name: "Speech bubble", text: "Try this", w: 280, h: 170, tilt: -4, path: "M30 2h220a28 28 0 0 1 28 28v72a28 28 0 0 1-28 28H112l-44 38 6-38H30a28 28 0 0 1-28-28V30A28 28 0 0 1 30 2z", room: [220, 100], up: 38}
  };
  window.STICKERS = {ICONS, STICKERS};
})();
