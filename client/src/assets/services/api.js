const url = 'http://localhost:3000';

export async function addTask(taskdata) {

    console.log(taskdata);
    const data = await fetch(`${url}/add`,{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(taskdata)
    });

    if(!data.ok){
        throw new Error("Fetching data error!");
    }

    return data.json();
}