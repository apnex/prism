[
    if type == "array" then . else [.] end | .[] | {
        ID: .id,
        NAME: (.name // "-"),
        MEMBERS: (.members | length),
        TYPE: (.spec.type // "group")
    }
]
