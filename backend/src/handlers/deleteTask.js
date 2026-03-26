const { DeleteCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../utils/dynamodb");
const { success, error } = require("../utils/response");

module.exports.handler = async (event) => {
  try {
    const userId = event.requestContext.authorizer.jwt.claims.sub;
    const taskId = event.pathParameters.id;

    await docClient.send(
      new DeleteCommand({
        TableName: process.env.TASKS_TABLE,
        Key: { userId, taskId },
        ConditionExpression: "attribute_exists(taskId)",
      })
    );

    return success({ message: "Task deleted successfully" });
  } catch (err) {
    if (err.name === "ConditionalCheckFailedException") {
      return error("Task not found", 404);
    }
    console.error("Delete task error:", err);
    return error("Could not delete task");
  }
};
