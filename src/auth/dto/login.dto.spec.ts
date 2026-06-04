import { validate } from 'class-validator';
import { LoginDto } from './login.dto';

describe('LoginDto', () => {
  let dto: LoginDto;

  beforeEach(() => {
    dto = new LoginDto();
  });

  it('should pass with valid email and password', async () => {
    dto.email = 'test@example.com';
    dto.password = 'anypassword';

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('should fail with invalid email', async () => {
    dto.email = 'invalid-email';
    dto.password = 'anypassword';

    const errors = await validate(dto);
    const emailErrors = errors.filter((error) => error.property === 'email');

    expect(emailErrors).toHaveLength(1);
    expect(emailErrors[0].constraints).toHaveProperty('isEmail');
  });

  it('should fail with missing password', async () => {
    dto.email = 'test@example.com';

    const errors = await validate(dto);
    const passwordErrors = errors.filter(
      (error) => error.property === 'password',
    );

    expect(passwordErrors).toHaveLength(1);
    expect(passwordErrors[0].constraints).toHaveProperty('isString');
  });

  it('should fail with non-string password', async () => {
    dto.email = 'test@example.com';
    (dto as unknown as { password: number }).password = 123;

    const errors = await validate(dto);
    const passwordErrors = errors.filter(
      (error) => error.property === 'password',
    );

    expect(passwordErrors).toHaveLength(1);
    expect(passwordErrors[0].constraints).toHaveProperty('isString');
  });
});
