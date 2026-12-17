import React from "react";
import {sjdon} from "./sjdon";

function createButton(label, action, runAction) {
    return ["button", {onClick: () => runAction(action), disabled: !action.isEnabled()}, label]
}

export const ControlBar = sjdon(({model}) => {
    const [actionError, setActionError] = React.useState(null);
    const runAction = action => {
        setActionError(null);
        try {
            const result = action.action();
            if (result && typeof result.catch === "function") {
                result.catch(error => setActionError(error.message || String(error)));
            }
        } catch (error) {
            setActionError(error.message || String(error));
        }
    };

    return ["section", {className: "controlBar", "aria-label": "Game controls"},
        ["div", {className: "controlGroup controlGroup--history"},
            ["h2", {className: "controlGroupTitle"}, "Game"],
            createButton("Undo", model.undo, runAction),
            createButton("Redo", model.redo, runAction),
            createButton("Restart", model.restart, runAction),
        ],
        ["div", {className: "controlGroup controlGroup--storage"},
            ["h2", {className: "controlGroupTitle"}, "Save and load"],
            createButton("Save Local", model.saveLocal, runAction),
            createButton("Load Local", model.loadLocal, runAction),
            createButton("Save Server", model.saveServer, runAction),
            createButton("Load Server", model.loadServer, runAction),
        ],
        actionError ? ["p", {role: "alert"}, actionError] : null
    ]
})
