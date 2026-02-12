[
    if type == "array" then . else [.] end | .[] | {
        ID: .id,
        NAME: (.name // "-"),
        SRC: (if .src | type == "object" then "{...}" else (.src // .srcId // "-") end),
        DST: (if .dst | type == "object" then "{...}" else (.dst // .dstId // "-") end),
        HOPS: ((.hops // []) | length)
    }
]
