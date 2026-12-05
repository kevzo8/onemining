export const THEME_KEY = "onemining.theme";

// Runs in <head> before first paint so the saved theme never flashes. Dark is the default.
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
