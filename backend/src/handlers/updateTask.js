const { UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../utils/dynamodb");
const { success, error } = require("../utils/response");

module.exports.handler = async (event) => {
  try {
    const userId = event.requestContext.authorizer.jwt.claims.sub;
    const taskId = event.pathParameters.id;
    const body = JSON.parse(event.body || "{}");

    const expressionParts = [];
    const expressionValues = {};
    const expressionNames = {};

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "dueDate",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        expressionParts.push(`#${field} = :${field}`);
        expressionValues[`:${field}`] = body[field];
        expressionNames[`#${field}`] = field;
      }
    }

    if (expressionParts.length === 0) {
      return error("No valid fields to update", 400);
    }

    expressionParts.push("#updatedAt = :updatedAt");
    expressionValues[":updatedAt"] = new Date().toISOString();
    expressionNames["#updatedAt"] = "updatedAt";

    const result = await docClient.send(
      new UpdateCommand({
        TableName: process.env.TASKS_TABLE,
        Key: { userId, taskId },
        UpdateExpression: `SET ${expressionParts.join(", ")}`,
        ExpressionAttributeValues: expressionValues,
        ExpressionAttributeNames: expressionNames,
        ReturnValues: "ALL_NEW",
        ConditionExpression: "attribute_exists(taskId)",
      })
    );

    return success(result.Attributes);
  } catch (err) {
    if (err.name === "ConditionalCheckFailedException") {
      return error("Task not found", 404);
    }
    console.error("Update task error:", err);
    return error("Could not update task");
  }
};
