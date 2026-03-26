const mockSend = jest.fn();

jest.mock("@aws-sdk/client-dynamodb", () => ({
  DynamoDBClient: jest.fn(() => ({})),
}));
jest.mock("@aws-sdk/lib-dynamodb", () => {
  return {
    DynamoDBDocumentClient: { from: () => ({ send: mockSend }) },
    PutCommand: jest.fn((params) => params),
    QueryCommand: jest.fn((params) => params),
    GetCommand: jest.fn((params) => params),
    UpdateCommand: jest.fn((params) => params),
    DeleteCommand: jest.fn((params) => params),
  };
});
jest.mock("uuid", () => ({ v4: () => "test-uuid-1234" }));

const { handler: createHandler } = require("../src/handlers/createTask");
const { handler: getTasksHandler } = require("../src/handlers/getTasks");
const { handler: getTaskHandler } = require("../src/handlers/getTask");
const { handler: updateHandler } = require("../src/handlers/updateTask");
const { handler: deleteHandler } = require("../src/handlers/deleteTask");

const mockEvent = (body = {}, pathParams = {}) => ({
  requestContext: {
    authorizer: { jwt: { claims: { sub: "user-123" } } },
  },
  body: JSON.stringify(body),
  pathParameters: pathParams,
});

describe("CreateTask", () => {
  beforeEach(() => mockSend.mockReset());

  it("creates a task successfully", async () => {
    mockSend.mockResolvedValue({});
    const res = await createHandler(
      mockEvent({ title: "Test Task", priority: "high" })
    );
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body);
    expect(body.title).toBe("Test Task");
    expect(body.taskId).toBe("test-uuid-1234");
    expect(body.priority).toBe("high");
  });

  it("returns 400 if title is missing", async () => {
    const res = await createHandler(mockEvent({}));
    expect(res.statusCode).toBe(400);
  });
});

describe("GetTasks", () => {
  beforeEach(() => mockSend.mockReset());

  it("returns tasks for a user", async () => {
    mockSend.mockResolvedValue({
      Items: [{ taskId: "1", title: "Task 1" }],
    });
    const res = await getTasksHandler(mockEvent());
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body)).toHaveLength(1);
  });

  it("returns empty array when no tasks", async () => {
    mockSend.mockResolvedValue({ Items: [] });
    const res = await getTasksHandler(mockEvent());
    expect(JSON.parse(res.body)).toEqual([]);
  });
});

describe("GetTask", () => {
  beforeEach(() => mockSend.mockReset());

  it("returns a single task", async () => {
    mockSend.mockResolvedValue({ Item: { taskId: "1", title: "Task 1" } });
    const res = await getTaskHandler(mockEvent({}, { id: "1" }));
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).title).toBe("Task 1");
  });

  it("returns 404 if not found", async () => {
    mockSend.mockResolvedValue({});
    const res = await getTaskHandler(mockEvent({}, { id: "999" }));
    expect(res.statusCode).toBe(404);
  });
});

describe("UpdateTask", () => {
  beforeEach(() => mockSend.mockReset());

  it("updates a task", async () => {
    mockSend.mockResolvedValue({
      Attributes: { taskId: "1", title: "Updated", status: "done" },
    });
    const res = await updateHandler(
      mockEvent({ title: "Updated", status: "done" }, { id: "1" })
    );
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).title).toBe("Updated");
  });

  it("returns 400 if no fields provided", async () => {
    const res = await updateHandler(mockEvent({}, { id: "1" }));
    expect(res.statusCode).toBe(400);
  });
});

describe("DeleteTask", () => {
  beforeEach(() => mockSend.mockReset());

  it("deletes a task", async () => {
    mockSend.mockResolvedValue({});
    const res = await deleteHandler(mockEvent({}, { id: "1" }));
    expect(res.statusCode).toBe(200);
  });
});
