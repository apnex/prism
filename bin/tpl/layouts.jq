[
    if type == "array" then . else [.] end | .[] | {
        ID: .id,
        NAME: (.name // "-"),
        TYPE: (.spec.type // "-"),
        ANCHOR: (.pos.anchor // .spec.anchor // "center"),
        MEMBERS: ((.members // .resolvedMembers // []) | length)
    }
]
