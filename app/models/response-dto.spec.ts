import { ResponseDTO } from './response-dto';

describe('ResponseDTO', () => {
  it('should allow creation of a valid object', () => {
    const response: ResponseDTO = {
      statusCode: '200',
      statusMsg: 'OK'
    };
    expect(response.statusCode).toBe('200');
    expect(response.statusMsg).toBe('OK');
  });

  it('should not allow missing required properties (compile-time)', () => {
    // This test is for TypeScript type checking and will not run at runtime,
    // but it documents that both properties are required.
    // Uncommenting the following lines should cause a TypeScript error:
    // const invalidResponse: ResponseDTO = { statusCode: '200' };
    expect(true).toBeTrue(); // Placeholder assertion
  });
});
