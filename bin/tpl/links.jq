[
    if type == "array" then . else [.] end | .[] | {
        ID: .id,
        NAME: (.name // "-"),
        SRC: .src,
        DST: .dst
    }
]
