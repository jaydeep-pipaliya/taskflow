const { PutCommand } = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");
const { docClient } = require("../utils/dynamodb");
const { success, error } = require("../utils/response");

module.exports.handler = async (event) => {
  try {
    const userId = event.requestContext.authorizer.jwt.claims.sub;
    const body = JSON.parse(event.body || "{}");

    if (!body.title) {
      return error("Title is required", 400);
    }

    const task = {
      userId,
      taskId: uuidv4(),
      title: body.title,
      description: body.description || "",
      status: body.status || "todo",
      priority: body.priority || "medium",
      dueDate: body.dueDate || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await docClient.send(
      new PutCommand({
        TableName: process.env.TASKS_TABLE,
        Item: task,
      })
    );

    return success(task, 201);
  } catch (err) {
    console.error("Create task error:", err);
    return error("Could not create task");
  }
};
