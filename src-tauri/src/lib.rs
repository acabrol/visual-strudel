#[cfg(not(target_os = "android"))]
mod loggerbridge;
#[cfg(not(target_os = "android"))]
mod midibridge;
#[cfg(not(target_os = "android"))]
mod oscbridge;

#[cfg(not(target_os = "android"))]
use std::sync::Arc;

#[cfg(not(target_os = "android"))]
use loggerbridge::Logger;
#[cfg(not(target_os = "android"))]
use tauri::Manager;
#[cfg(not(target_os = "android"))]
use tokio::sync::mpsc;
#[cfg(not(target_os = "android"))]
use tokio::sync::Mutex;

#[cfg(target_os = "android")]
#[tauri::command]
async fn sendmidi(_messagesfromjs: serde_json::Value) -> Result<(), String> {
  Ok(())
}

#[cfg(target_os = "android")]
#[tauri::command]
async fn sendosc(_messagesfromjs: serde_json::Value) -> Result<(), String> {
  Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  let builder = tauri::Builder::default().plugin(tauri_plugin_clipboard_manager::init());

  #[cfg(not(target_os = "android"))]
  let builder = {
    let (async_input_transmitter_midi, async_input_receiver_midi) = mpsc::channel(1);
    let (async_output_transmitter_midi, async_output_receiver_midi) = mpsc::channel(1);
    let (async_input_transmitter_osc, async_input_receiver_osc) = mpsc::channel(1);
    let (async_output_transmitter_osc, async_output_receiver_osc) = mpsc::channel(1);

    builder
      .manage(midibridge::AsyncInputTransmit {
        inner: Mutex::new(async_input_transmitter_midi),
      })
      .manage(oscbridge::AsyncInputTransmit {
        inner: Mutex::new(async_input_transmitter_osc),
      })
      .invoke_handler(tauri::generate_handler![midibridge::sendmidi, oscbridge::sendosc])
      .setup(|app| {
        let window = Arc::new(app.get_webview_window("main").unwrap());
        let logger = Logger { window };
        midibridge::init(
          logger.clone(),
          async_input_receiver_midi,
          async_output_receiver_midi,
          async_output_transmitter_midi,
        );
        oscbridge::init(
          logger,
          async_input_receiver_osc,
          async_output_receiver_osc,
          async_output_transmitter_osc,
        );
        Ok(())
      })
  };

  #[cfg(target_os = "android")]
  let builder = builder.invoke_handler(tauri::generate_handler![sendmidi, sendosc]);

  builder
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
