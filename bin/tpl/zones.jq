[
    if type == "array" then . else [.] end | .[] | {
        ID: .id,
        NAME: (.name // "-"),
        LAYOUT: .layout,
        CELLS: (.cells | length),
        TYPE: (.spec.type // "panel")
    }
]
