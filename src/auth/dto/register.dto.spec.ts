import { validate } from 'class-validator';
import { RegisterDto } from './register.dto';

describe('RegisterDto', () => {
  let dto: RegisterDto;

  beforeEach(() => {
    dto = new RegisterDto();
  });

  describe('email validation', () => {
    it('should pass with valid email', async () => {
      dto.email = 'test@example.com';
      dto.password = 'Password123!';

      const errors = await validate(dto);
      const emailErrors = errors.filter((error) => error.property === 'email');

      expect(emailErrors).toHaveLength(0);
    });

    it('should fail with invalid email', async () => {
      dto.email = 'invalid-email';
      dto.password = 'Password123!';

      const errors = await validate(dto);
      const emailErrors = errors.filter((error) => error.property === 'email');

      expect(emailErrors).toHaveLength(1);
      expect(emailErrors[0].constraints).toHaveProperty('isEmail');
    });
  });

  describe('password validation', () => {
    beforeEach(() => {
      dto.email = 'test@example.com';
    });

    it('should pass with strong password', async () => {
      dto.password = 'Password123!';

      const errors = await validate(dto);
      const passwordErrors = errors.filter(
        (error) => error.property === 'password',
      );

      expect(passwordErrors).toHaveLength(0);
    });

    it('should fail with short password', async () => {
      dto.password = 'Pass1!';

      const errors = await validate(dto);
      const passwordErrors = errors.filter(
        (error) => error.property === 'password',
      );

      expect(passwordErrors).toHaveLength(1);
      expect(passwordErrors[0].constraints).toHaveProperty('minLength');
    });

    it('should fail with password missing uppercase', async () => {
      dto.password = 'password123!';

      const errors = await validate(dto);
      const passwordErrors = errors.filter(
        (error) => error.property === 'password',
      );

      expect(passwordErrors).toHaveLength(1);
      expect(passwordErrors[0].constraints).toHaveProperty('matches');
    });

    it('should fail with password missing lowercase', async () => {
      dto.password = 'PASSWORD123!';

      const errors = await validate(dto);
      const passwordErrors = errors.filter(
        (error) => error.property === 'password',
      );

      expect(passwordErrors).toHaveLength(1);
      expect(passwordErrors[0].constraints).toHaveProperty('matches');
    });

    it('should fail with password missing number', async () => {
      dto.password = 'Password!';

      const errors = await validate(dto);
      const passwordErrors = errors.filter(
        (error) => error.property === 'password',
      );

      expect(passwordErrors).toHaveLength(1);
      expect(passwordErrors[0].constraints).toHaveProperty('matches');
    });

    it('should fail with password missing special character', async () => {
      dto.password = 'Password123';

      const errors = await validate(dto);
      const passwordErrors = errors.filter(
        (error) => error.property === 'password',
      );

      expect(passwordErrors).toHaveLength(1);
      expect(passwordErrors[0].constraints).toHaveProperty('matches');
    });
  });

  describe('optional fields', () => {
    beforeEach(() => {
      dto.email = 'test@example.com';
      dto.password = 'Password123!';
    });

    it('should pass without firstName and lastName', async () => {
      dto.roleId = 'test-role-id';
      dto.appId = 'test-app-id';

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass with firstName and lastName', async () => {
      dto.firstName = 'John';
      dto.lastName = 'Doe';
      dto.roleId = 'test-role-id';
      dto.appId = 'test-app-id';

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail with non-string firstName', async () => {
      (dto as unknown as { firstName: number }).firstName = 123;

      const errors = await validate(dto);
      const firstNameErrors = errors.filter(
        (error) => error.property === 'firstName',
      );

      expect(firstNameErrors).toHaveLength(1);
      expect(firstNameErrors[0].constraints).toHaveProperty('isString');
    });
  });
});
