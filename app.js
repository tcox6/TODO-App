
/**
 * Get all buttons and dynamically created elements from document
 */
// get buttons to move forward and back a week
const weekForwardButton = document.getElementById("weekForwardButton");
const weekBackButton = document.getElementById("weekBackButton");
const dayElements = document.getElementsByClassName("calendarDay");

// get the divs that will contain the tasks for each day
let dayDivsOutstanding = [];
let dayDivsCompleted = [];
for (let i = 0; i <= 5; i++) {
    dayDivsCompleted[i] = document.getElementById("completedTasksDay" + i.toString());
    dayDivsOutstanding[i] = document.getElementById("outstandingTasksDay" + i.toString());
}

// get the buttons that can be used to add tasks for a given day
let daysAddTaskButton = [];
for (let i = 0; i <= 5; i++) {
    daysAddTaskButton[i] = document.getElementById("addTask" + i.toString());
}

const heading = document.getElementById("heading");

// Flag for whether an item is currently being edited (deactivate keyboard shortcut 'n' for creating new item)
let currentlyEditItem = false;

/**
 * Retrieve all tasks from local browser storage
 */
let todoList = JSON.parse(localStorage.getItem("todoList"));

// if the local storage key doesn't exist, create it
if (todoList == null) {
    data = {
        "allTasks": {}, // store tasks identified by days since epoch
        "nextID": 0
    }
    localStorage.setItem("todoList", JSON.stringify(data));
    todoList = JSON.parse(localStorage.getItem("todoList"));
}

/**
 * Get current date and calculate the view date (will be a Monday)
 */
const currentDate = new Date();

// calculate current viewing date
let viewingDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
if (viewingDate.getDay() === 6) { // saturday
    viewingDate.setDate(viewingDate.getDate() + 2);
} else if (viewingDate.getDay() === 0) { // sunday
    viewingDate.setDate(viewingDate.getDate() + 1);
} else { // monday to friday
    viewingDate.setDate(viewingDate.getDate() - (viewingDate.getDay() - 1));
}

/**
 * Rules for colouring tasks
 */
const taskColours = {
    "KMA255": [220, 133, 128],
    "KIT202": [149, 218, 182],
    "KIT300": [242, 230, 177],
    "CSIRO": [131, 178, 208]
    // expand as needed
};
const defaultTaskColour = []; // TODO: populate

/**
 * Function declarations
 */
function updateDateRanges() {
    // need to calculate date of monday
    for (let i = 1; i <= 5; i++) {
        let tempDate = new Date(viewingDate.getFullYear(), viewingDate.getMonth(), viewingDate.getDate());
        tempDate.setDate(viewingDate.getDate() + (i - 1));
        document.getElementById("dayDate" + i.toString()).innerHTML = tempDate.getDate();
    }

    let headingText = viewingDate.toDateString().split(" ")
    headingText.shift()

    heading.innerText = headingText.join(" ");
}

function getDaysSinceEpoch(date = new Date()) {
    const localMidnight = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    );

    return Math.floor(localMidnight.getTime() / 86400000);
}

function createItemDivs(id) {
    // create new divs
    const newItemContainer = document.createElement("div");
    newItemContainer.className = "todoItemContainer";
    newItemContainer.id = "todoItemContainer" + id;

    const newItemLeft = document.createElement("div");
    newItemLeft.className = "todoItemLeft";
    newItemLeft.id = "todoItemLeft" + id;

    const newItemRight = document.createElement("div");
    newItemRight.className = "todoItemRight";
    newItemRight.id = "todoItemRight" + id;

    const newItemPriorityBar = document.createElement("div");
    newItemPriorityBar.className = "todoItemPriorityBar";
    newItemPriorityBar.id = "todoItemPriorityBar" + id;
    newItemPriorityBar.style.backgroundColor = "lightgreen";

    const newItemTitleAndDescription = document.createElement("div");

    const newItemTitle = document.createElement("h2");
    newItemTitle.className = "todoItemTitle";
    newItemTitle.id = "todoItemTitle" + id;
    if (getTask(id) != null && getTask(id)["completed"]) {
        newItemTitle.style.setProperty("text-decoration", "line-through");
    }

    const newItemDescription = document.createElement("p");
    newItemDescription.className = "todoItemDescription";
    newItemDescription.id = "todoItemDescription" + id;
    if (getTask(id) != null && getTask(id)["completed"]) {
        newItemDescription.style.setProperty("text-decoration", "line-through");
    }

    const newItemEditContainer = document.createElement("div");
    newItemEditContainer.className = "newItemEditContainer";

    const newItemEditIcon = document.createElement("img");
    newItemEditIcon.className = "todoItemEditIcon";
    newItemEditIcon.id = "todoItemEditIcon" + id;
    newItemEditIcon.src = "./assets/editIcon.svg";

    const newItemDeleteIcon = document.createElement("img");
    newItemDeleteIcon.className = "todoItemEditAccIcon";
    newItemDeleteIcon.id = "todoItemDeleteIcon" + id;
    newItemDeleteIcon.src = "./assets/deleteIcon.svg";
    newItemDeleteIcon.style.display = "none";

    const newItemDoneIcon = document.createElement("img");
    newItemDoneIcon.className = "todoItemEditAccIcon";
    newItemDoneIcon.id = "todoItemDoneIcon" + id;
    newItemDoneIcon.src = "./assets/tick.svg";
    newItemDoneIcon.style.display = "none";

    const newItemStarContainer = document.createElement("div");
    newItemStarContainer.className = "newItemStarContainer";

    const newItemStarIcon = document.createElement("img");
    newItemStarIcon.className = "todoItemStarIcon";
    newItemStarIcon.id = "todoIteStarIcon" + id;
    if (getTask(id) != null && getTask(id)["starred"]) {
        newItemStarIcon.src = "./assets/starRed.svg";
    } else {
        newItemStarIcon.src = "./assets/starWhite.svg";
    }

    // event listener for edit icon
    newItemEditIcon.addEventListener('click', (event) => {
        event.stopPropagation(); // Prevent conflicts with other event listeners
        editItem({
            "newItemContainer": newItemContainer, 
            "newItemLeft": newItemLeft, 
            "newItemRight": newItemRight, 
            "newItemPriorityBar": newItemPriorityBar, 
            "newItemTitle": newItemTitle,
            "newItemEditIcon": newItemEditIcon,
            "newItemStarIcon": newItemStarIcon,
            "newItemDeleteIcon": newItemDeleteIcon,
            "newItemDoneIcon": newItemDoneIcon,
            "newItemDescription": newItemDescription
            },
        id);

        // set source for done icon
        if (getTask(id)["completed"]) {
            newItemDoneIcon.src = "./assets/notDone.svg";
        } else {
            newItemDoneIcon.src = "./assets/tick.svg";
        }

        newItemDeleteIcon.style.display = "block";
        newItemDoneIcon.style.display = "block";
        newItemEditIcon.style.display = "none";
    });

    // event listener for delete icon
    newItemDeleteIcon.addEventListener('click', (event) => {
        event.stopPropagation(); // Prevent conflicts with other event listeners
        deleteItem(id);
        // do not need to make edit icon visible as it will be deleted
    });

    // event listener for the done icon
    newItemDoneIcon.addEventListener('click', (event) => {
        event.stopPropagation(); // Prevent conflicts with other event listeners
        let currentItem = getTask(id);
        updateTask(currentItem["title"], 
                    currentItem["description"], 
                    currentItem["priority"], 
                    currentItem["ID"], 
                    !currentItem["completed"],
                    currentItem["starred"]
                );
        
        // hide edit icon
        newItemDeleteIcon.style.display = "none";
        newItemDoneIcon.style.display = "none";
        newItemEditIcon.style.display = "block";
    });

    // event listener for starred icon
    newItemStarIcon.addEventListener('click', (event) => {
        event.stopPropagation(); // Prevent conflicts with other event listeners
        let currentItem = getTask(id);
        updateTask(currentItem["title"], 
                    currentItem["description"], 
                    currentItem["priority"], 
                    currentItem["ID"], 
                    currentItem["completed"],
                    !currentItem["starred"]
                );
        // change icon
        if (currentItem["starred"]) { // Will become unstarred
            newItemStarIcon.src = "./assets/starRed.svg";
        } else {
            newItemStarIcon.src = "./assets/starWhite.svg";
        }
    });

    newItemTitleAndDescription.appendChild(newItemTitle);
    newItemTitleAndDescription.appendChild(newItemDescription);

    newItemLeft.appendChild(newItemPriorityBar);
    newItemLeft.appendChild(newItemTitleAndDescription);

    newItemEditContainer.appendChild(newItemEditIcon);
    newItemEditContainer.appendChild(newItemDeleteIcon);
    newItemEditContainer.appendChild(newItemDoneIcon);
    newItemRight.appendChild(newItemEditContainer);

    newItemStarContainer.appendChild(newItemStarIcon);
    newItemRight.append(newItemStarContainer);

    newItemContainer.appendChild(newItemLeft);
    newItemContainer.appendChild(newItemRight);

    return {
        "newItemContainer": newItemContainer, 
        "newItemLeft": newItemLeft, 
        "newItemRight": newItemRight, 
        "newItemPriorityBar": newItemPriorityBar, 
        "newItemTitle": newItemTitle,
        "newItemEditIcon": newItemEditIcon,
        "newItemDeleteIcon": newItemDeleteIcon,
        "newItemDoneIcon": newItemDoneIcon,
        "newItemDescription": newItemDescription
    };
}

function setPriorityColor(element, priority) {
    if (priority == 0) {
        element.style.backgroundColor = "lightgreen";
    } else if (priority == 1) {
        element.style.backgroundColor = "green";
    } else if (priority == 2) {
        element.style.backgroundColor = "yellow";
    } else if (priority == 3) {
        element.style.backgroundColor = "red";
    }
}

function createTask(title, description, priority, id, completed, starred) {
    task = {
        "title": title,
        "description": description,
        "priority": priority, // 0=lowest, 1=low, 2=medium, 3=high
        "ID": id,
        "completed": completed,
        "starred": starred
    };

    return task;
}

function getTask(id) {
    for (i = 0; i < Object.keys(todoList["allTasks"]).length; i++) {
        let key = Object.keys(todoList["allTasks"])[i];
        for (j = 0; j < todoList["allTasks"][key].length; j++) {
            if (todoList["allTasks"][key][j]["ID"] == id) {
                return todoList["allTasks"][key][j];
            }
        }
    }

    return null;
}

function updateTask(title, description, priority, id, completed, starred) {
    for (i = 0; i < Object.keys(todoList["allTasks"]).length; i++) {
        let key = Object.keys(todoList["allTasks"])[i];
        for (j = 0; j < todoList["allTasks"][key].length; j++) {
            if (todoList["allTasks"][key][j]["ID"] == id) {
                todoList["allTasks"][key][j] = createTask(title, description, priority, id, completed, starred);
            }
        }
    }

    // save changes
    localStorage.setItem("todoList", JSON.stringify(todoList));

    // refresh view (resets priority ordering)
    clearItems();
    loadItems();

    currentlyEditItem = false;
}

function deleteItem(id) {
    for (i = 0; i < Object.keys(todoList["allTasks"]).length; i++) {
        let key = Object.keys(todoList["allTasks"])[i];
        for (j = 0; j < todoList["allTasks"][key].length; j++) {
            if (todoList["allTasks"][key][j]["ID"] == id) {
                todoList["allTasks"][key].splice(j, 1);
            }
        }
    }

    // save changes
    localStorage.setItem("todoList", JSON.stringify(todoList));

    // refresh view (resets priority ordering)
    clearItems();
    loadItems();
}

function editItem(elements, id) {
    currentlyEditItem = true;
    let priority = getTask(id)["priority"];

    // automatically focus on title and put cursor in correct position and make editable
    elements["newItemTitle"].contentEditable = "true";  // make editable
    elements["newItemTitle"].focus();
    const range = document.createRange();
    range.selectNodeContents(elements["newItemTitle"]);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    // Flag for detecing whether a field has been blurred by the user tabbing through or clicking off the field.
    // Only need to save if click off the field (or press enter after setting priority)
    // Any intermediate saves will be lose focus on all fields, so are bad
    let validBlur = false;

    // add an event listener for 'enter' to go to next field
    elements["newItemTitle"].addEventListener('keydown', (event) => {
        if (event.code == "Enter" || event.code == "Tab") {
            event.preventDefault();
            validBlur = true; // Will be set to false in blur event listeners (below)s
            elements["newItemTitle"].contentEditable = "false";

            elements["newItemDescription"].contentEditable = "true";
            elements["newItemDescription"].focus();

            elements["newItemDescription"].addEventListener('keydown', (event) => {
                if (event.code == "Enter" || event.code == "Tab") {
                    event.preventDefault();
                    validBlur = true; // Will be set to false in blur event listeners (below)
                    elements["newItemDescription"].contentEditable = "false";

                    elements["newItemPriorityBar"].contentEditable = "true";
                    elements["newItemPriorityBar"].focus();

                    elements["newItemPriorityBar"].addEventListener('keydown', (event) => {
                        event.preventDefault();
                        if (event.code == "Tab") {
                            priority = (priority + 1) % 4;

                            setPriorityColor(elements["newItemPriorityBar"], priority);
                        } else if (event.code == "Enter") {
                            validBlur = true;
                            elements["newItemPriorityBar"].contentEditable = "false";

                            elements["newItemDeleteIcon"].style.display = "none";
                            elements["newItemDoneIcon"].style.display = "none";
                            elements["newItemEditIcon"].style.display = "block";

                            // update task JSON object
                            // retrieve data from todo item title
                            let title = elements["newItemTitle"].innerText;
                            let description = elements["newItemDescription"].innerText;
                            updateTask(title, description, priority, id, getTask(id)["completed"], getTask(id)["starred"]);
                        }
                    });
                }
            });
        }
    });

    // Event listener for clicking away while editing
    document.addEventListener('click', (e) => {
        let elementKeys = Object.keys(elements);
        let clickOnItem = false;
        for (let i = 0; i < elementKeys.length; i++) {
            if (e.target == elements[elementKeys[i]]) {
                clickOnItem = true;
            }
        }

        if (!clickOnItem) {
            elements["newItemDeleteIcon"].style.display = "none";
            elements["newItemDoneIcon"].style.display = "none";
            elements["newItemEditIcon"].style.display = "block";
            updateTask(elements["newItemTitle"].innerText, elements["newItemDescription"].innerText, priority, id, getTask(id)["completed"], getTask(id)["starred"]);
        }
        if (!validBlur) {
            updateTask(elements["newItemTitle"].innerText, elements["newItemDescription"].innerText, priority, id, getTask(id)["completed"], getTask(id)["starred"]);
        }
        validBlur = false;
    });

    // add an event listener to click out of the title field
    elements["newItemTitle"].addEventListener('blur', (event) => {
        elements["newItemTitle"].contentEditable = "false";
        // // Only save the task if blur isn't caused by tabbing through fields
        // //  and click is not on delete
        validBlur = false;
    });

    // add an event listener to click out of the description field
    elements["newItemDescription"].addEventListener('blur', (event) => {
        elements["newItemDescription"].contentEditable = "false";
        // if (!validBlur) {
        //     updateTask(elements["newItemTitle"].innerText, elements["newItemDescription"].innerText, priority, id, false);
        // }
        // validBlur = false;
    });

    // add an event listener for click out of priority bar
    elements["newItemPriorityBar"].addEventListener('blur', (event) => {
        elements["newItemPriorityBar"].contentEditable = "false";
        // if (!validBlur) {
        //     updateTask(elements["newItemTitle"].innerText, elements["newItemDescription"].innerText, priority, id, false);
        // }
        // validBlur = false;
    });
}

function clearItems() {
    for (let i = 0; i <= 5; i++) {
        const parentOutstanding = dayDivsOutstanding[i];
        while (parentOutstanding.firstChild) {
            parentOutstanding.removeChild(parentOutstanding.firstChild);
        }
        const parentCompleted = dayDivsCompleted[i];
        while (parentCompleted.firstChild) {
            parentCompleted.removeChild(parentCompleted.firstChild);
        }
    }

    // also clear the list of starred items
    const starredItemsList = document.getElementById("starredItemsList");
    starredItemsList.innerHTML = "";
}

function colourTaskBackground(backgroundElement, title) {
    substrings = Object.keys(taskColours);

    for (let i = 0; i < substrings.length; i++) {
        if (title.includes(substrings[i])) {
            backgroundElement.style.backgroundColor = "rgba(" + taskColours[substrings[i]][0] 
                                                              + "," + taskColours[substrings[i]][1] 
                                                              + "," + taskColours[substrings[i]][2] 
                                                              + ",0.5)"
        }
    }
}

function loadItems() {
    // iterate through all days
    for (i = 0; i < Object.keys(todoList["allTasks"]).length; i++) {
        let key = Object.keys(todoList["allTasks"])[i];

        // check if day is in range of current view
        //console.log(getDaysSinceEpoch(viewingDate));
        //console.log(Number(key));
        //console.log(getDaysSinceEpoch(new Date()));
        if (Number(key) >= getDaysSinceEpoch(viewingDate) && Number(key) <= getDaysSinceEpoch(viewingDate) + 4) {
            // iterate through all tasks for the day
            let tempTasks = []; // add all tasks to this to facilitate sorting by priority
            for (j = 0; j < todoList["allTasks"][key].length; j++) {
                tempTasks[j] = todoList["allTasks"][key][j];
            }

            // sort tasks in descending order of priority
            tempTasks.sort((a, b) => b["priority"] - a["priority"]);

            // add to page - create HTML structure
            for (let k = 0; k < tempTasks.length; k++) {
                elements = createItemDivs(tempTasks[k]["ID"]);

                // populate data
                elements["newItemTitle"].innerText = tempTasks[k]["title"];
                elements["newItemDescription"].innerText = tempTasks[k]["description"];
                setPriorityColor(elements["newItemPriorityBar"], tempTasks[k]["priority"]);

                // colour background
                //colourTaskBackground(elements["newItemTitle"], tempTasks[k]["title"]);

                // append to parent div
                if (tempTasks[k]["completed"]) {
                    dayDivsCompleted[Number(key) - getDaysSinceEpoch(viewingDate) + 1].appendChild(elements["newItemContainer"]);
                } else {
                    dayDivsOutstanding[Number(key) - getDaysSinceEpoch(viewingDate) + 1].appendChild(elements["newItemContainer"]);
                }
            }
        } else if (Number(key) < getDaysSinceEpoch(viewingDate)) {
            // iterate through all past tasks
            let tempTasks = []; // add all tasks to this to facilitate sorting by priority
            let numTempTasks = 0;
            for (j = 0; j < todoList["allTasks"][key].length; j++) {
                // check if task is not done
                if (!todoList["allTasks"][key][j]["completed"]) {
                    tempTasks[numTempTasks] = todoList["allTasks"][key][j];
                    numTempTasks = numTempTasks + 1;
                }
            }

            // sort tasks in descending order of priority
            tempTasks.sort((a, b) => b["priority"] - a["priority"]);

            // add to page - create HTML structure
            for (let k = 0; k < tempTasks.length; k++) {
                elements = createItemDivs(tempTasks[k]["ID"]);

                // populate data
                elements["newItemTitle"].innerText = tempTasks[k]["title"];
                elements["newItemDescription"].innerText = tempTasks[k]["description"];
                setPriorityColor(elements["newItemPriorityBar"], tempTasks[k]["priority"]);

                // colour background
                //colourTaskBackground(elements["newItemTitle"], tempTasks[k]["title"]);

                // append to parent div
                dayDivsOutstanding[0].appendChild(elements["newItemContainer"]);
            }
        }

        // Also need to populate the starred items list
        for (j = 0; j < todoList["allTasks"][key].length; j++) {
            if (todoList["allTasks"][key][j]["starred"] && !todoList["allTasks"][key][j]["completed"]) {
                const starredItemList = document.getElementById("starredItemsList");
                const li = document.createElement("li");
                li.innerHTML = todoList["allTasks"][key][j]["title"];
                starredItemList.appendChild(li);
            }
        }
    }
}

function addTask(index) {
    // create divs
    const newDivs = createItemDivs(todoList["nextID"].toString());

    // increment id
    todoList["nextID"] = todoList["nextID"] + 1;

    // append to parent div
    dayDivsOutstanding[index].appendChild(newDivs["newItemContainer"]);

    // create new task
    newTask = createTask(newDivs["newItemTitle"].innerHTML, newDivs["newItemDescription"], 0, todoList["nextID"] - 1, false, false);
    let tempDate = new Date(viewingDate.getFullYear(), viewingDate.getMonth(), viewingDate.getDate());
    tempDate.setDate(tempDate.getDate() + index - 1);
    let daysSinceEpoch = getDaysSinceEpoch(tempDate);
    if (todoList["allTasks"][daysSinceEpoch.toString()] == null) {
        todoList["allTasks"][daysSinceEpoch.toString()] = [newTask];
    } else {
        tempLength = todoList["allTasks"][daysSinceEpoch.toString()].length;
        todoList["allTasks"][daysSinceEpoch.toString()][tempLength] = newTask;
    }

    // allow user to edit the new item
    editItem(newDivs, todoList["nextID"] - 1);
}

// Add keyboard shortcut for adding item
// Start at i=0 allows create new item in 'past'; there are currently no protections
//  against this anyway.
for (let i = 0; i < dayElements.length; i++) {
    dayElements[i].addEventListener("keydown", (e) => {
        if (e.code == "KeyN" && !currentlyEditItem) {
            addTask(i);
            e.preventDefault();
        }
    });
}

/**
 * Event handlers
 */
weekForwardButton.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent conflicts with other event listeners
    viewingDate.setDate(viewingDate.getDate() + 7);
    updateDateRanges();
    clearItems();
    loadItems();
});

weekBackButton.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent conflicts with other event listeners
    viewingDate.setDate(viewingDate.getDate() - 7);
    updateDateRanges();
    clearItems();
    loadItems();
});

// listen for task adding
for (let i = 0; i <= 5; i++) {
    daysAddTaskButton[i].addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent conflicts with other event listeners
        addTask(i);
    });
}

// Listen for create backup
document.getElementById("backupBtn").addEventListener('click', (e) => {
    const jsonString = JSON.stringify(todoList, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = "todoBackup.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

});

/**
 * Setup
 */
updateDateRanges();
loadItems();