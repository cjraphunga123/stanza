const { app, BrowserWindow, session } = require("electron");
const path = require("path");
function createWindow() {
  const win = new BrowserWindow({width:1280,height:850,minWidth:760,minHeight:600,title:"VoiceType Word",webPreferences:{contextIsolation:true,nodeIntegration:false}});
  win.loadFile(path.join(__dirname,"..","dist","index.html"));
}
app.whenReady().then(()=>{
  session.defaultSession.setPermissionRequestHandler((_wc,permission,callback)=>callback(permission==="media"));
  createWindow();
  app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit();});