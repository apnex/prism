[ 
    to_entries | .[] | 
    select(.value | type == "array") | 
    { 
        ENTITY: (.key | ascii_upcase), 
        COUNT: (.value | length) 
    } 
]
