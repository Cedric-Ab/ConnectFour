import React from "react"
import {createRoot} from "react-dom/client"

import {sjdon} from "./sjdon";


const Counter = sjdon(() => {
    const [count, setCount] = React.useState(0)
    return ["button", {onClick: () => setCount(n => n + 1)}, `Count: ${count}`]
})

export const App = sjdon(() => ["main", ["h1", "Hello"], [Counter]])

const root = document.getElementById("root");

createRoot(root).render(React.createElement(App))
