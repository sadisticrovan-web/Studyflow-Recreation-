/* StudyFlow offline AI worker: runs WebLLM off the main thread so the UI stays smooth. */
import {WebWorkerMLCEngineHandler} from "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.79/+esm";
var handler=new WebWorkerMLCEngineHandler();
self.onmessage=function(m){handler.onmessage(m)};
