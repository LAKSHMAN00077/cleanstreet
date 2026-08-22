jest.mock('../../models/Report');
jest.mock('../../utils/logger');

const Report = require('../../models/Report');
const {
  handleCreateReport,
  handleListMyReports,
  handleDeleteReport,
} = require('../report.controller');

const USER_ID = 'a'.repeat(24);

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

const validBody = {
  title: 'Dumped garbage bags',
  description: 'Two large bags of household waste left beside the public bin overnight.',
  location: 'Main St & 5th Ave',
  imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
};

describe('handleCreateReport', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates the report and returns a 201', async () => {
    Report.create = jest.fn().mockResolvedValue({ _id: 'b'.repeat(24), ...validBody });
    const res = mockRes();
    const next = jest.fn();

    await handleCreateReport({ body: validBody, user: { _id: USER_ID } }, res, next);

    expect(Report.create).toHaveBeenCalledWith(
      expect.objectContaining({ ...validBody, reportedBy: USER_ID })
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(next).not.toHaveBeenCalled();
  });

  it('passes a 400 validation error to next when fields are missing', async () => {
    const res = mockRes();
    const next = jest.fn();

    await handleCreateReport({ body: { title: 'x' }, user: { _id: USER_ID } }, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].status).toBe(400);
    expect(Report.create).not.toHaveBeenCalled();
  });
});

describe('handleListMyReports', () => {
  it('returns the reports that belong to the requesting user', async () => {
    const reports = [{ _id: 'c'.repeat(24) }];
    const find = jest.fn().mockReturnValue({
      sort: jest.fn().mockResolvedValue(reports),
    });
    Report.find.mockImplementation(find);
    const res = mockRes();
    const next = jest.fn();

    await handleListMyReports({ user: { _id: USER_ID } }, res, next);

    expect(Report.find).toHaveBeenCalledWith({ reportedBy: USER_ID });
    expect(res.json).toHaveBeenCalledWith(reports);
  });
});

describe('handleDeleteReport', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a message after deleting an owned report', async () => {
    const deleteOne = jest.fn().mockResolvedValue();
    Report.findOne.mockResolvedValue({ _id: 'd'.repeat(24), deleteOne });
    const res = mockRes();
    const next = jest.fn();

    await handleDeleteReport({ params: { id: 'd'.repeat(24) }, user: { _id: USER_ID } }, res, next);

    expect(deleteOne).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({ message: 'Report deleted' });
  });

  it('passes a 404 error to next when the report does not exist or is not owned', async () => {
    Report.findOne.mockResolvedValue(null);
    const res = mockRes();
    const next = jest.fn();

    await handleDeleteReport({ params: { id: 'e'.repeat(24) }, user: { _id: USER_ID } }, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].status).toBe(404);
  });
});
