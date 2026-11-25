async function getDatas(){
    return "helloworld"
}
function getDatas(){
    return new Promise((resolve)=>{
        setTimeout(()=>{
        console.log("delayed time") 
        resolve()
        },2000)
    })
}

async function display(){
    console.log("Start")
    await getDatas();
    console.log("end")
}
display()


