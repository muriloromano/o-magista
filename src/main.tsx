import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App"
import { guardarOrigemDaPrimeiraVisita } from "@/lib/youdraw"

guardarOrigemDaPrimeiraVisita()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
