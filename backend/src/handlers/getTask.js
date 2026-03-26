const { GetCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../utils/dynamodb");
const { success, error } = require("../utils/response");

module.exports.handler = async (event) => {
  try {
    const userId = event.requestContext.authorizer.jwt.claims.sub;
    const taskId = event.pathParameters.id;

    const result = await docClient.send(
      new GetCommand({
        TableName: process.env.TASKS_TABLE,
        Key: { userId, taskId },
      })
    );

    if (!result.Item) {
      return error("Task not found", 404);
    }

    return success(result.Item);
  } catch (err) {
    console.error("Get task error:", err);
    return error("Could not retrieve task");
  }
};
