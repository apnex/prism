[
    if type == "array" then . else [.] end | .[] | {
        ID: .id,
        NAME: (.name // "-"),
        TYPE: (.type // .spec.type // .templateId // "unknown"),
        LABEL: (.tags.label // .label.text // "-"),
        STATUS: (.tags.status // "active")
    }
]
