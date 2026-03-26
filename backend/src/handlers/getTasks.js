const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../utils/dynamodb");
const { success, error } = require("../utils/response");

module.exports.handler = async (event) => {
  try {
    const userId = event.requestContext.authorizer.jwt.claims.sub;

    const result = await docClient.send(
      new QueryCommand({
        TableName: process.env.TASKS_TABLE,
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: {
          ":userId": userId,
        },
      })
    );

    return success(result.Items || []);
  } catch (err) {
    console.error("Get tasks error:", err);
    return error("Could not retrieve tasks");
  }
};
