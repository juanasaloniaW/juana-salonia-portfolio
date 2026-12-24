/* Admin pages only: if another site loads this page inside a frame, show
   nothing, so nobody can trick Juana into clicking on a hidden panel. */
if (window.top !== window.self) document.documentElement.style.display = "none";
