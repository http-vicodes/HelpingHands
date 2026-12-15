<?php declare(strict_types=1);

use PHPUnit\Framework\TestCase;

require_once __DIR__ . "/../functions.php";

final class ProfileTests extends TestCase
{
    public function testValidateUserAcceptsValidNameAndEmail(): void
    {
        $input = [
            "name" => "  Alex Volunteer  ",
            "email" => "alex@example.com"
        ];
        $this->check("U01 normal name", true, validateUser($input) === []);
        $this->assertSame([], validateUser($input));

        $input["name"] = str_repeat("x", 100);
        $this->check("U04 100 characters", true, validateUser($input) === []);
        $this->assertSame([], validateUser($input));
    }

    public function testValidateUserRejectsMissingNameAndInvalidEmail(): void
    {
        $input = [
            "name" => "",
            "email" => "alex@example.com"
        ];
        $errors = validateUser($input);
        $this->check("U02 empty name", false, $errors === []);
        $this->assertArrayHasKey("name", $errors);

        $input["name"] = "  ";
        $errors = validateUser($input);
        $this->check("U03 three spaces", false, $errors === []);
        $this->assertArrayHasKey("name", $errors);

        $input = [
            "name" => "Alex Volunteer",
            "email" => "not-an-email"
        ];
        $errors = validateUser($input);
        $this->check("U06 invalid email", false, $errors === []);
        $this->assertSame([
            "email" => "A valid email is required"
        ], $errors);
    }

    public function testValidateUserRejectsNameLongerThan100Characters(): void
    {
        $input = [
            "name" => str_repeat("x", 101),
            "email" => "alex@example.com"
        ];
        $errors = validateUser($input);
        $this->check("U05 101 characters", false, $errors === []);
        $this->assertSame([
            "name" => "Name is required and must be less than 100 characters",
        ], $errors);
    }

    public function testValidateProfileAcceptsValidDataAndExistingReferences(): void
    {
        $pdo = $this->createMock(PDO::class);
        $interestStatement = $this->createMock(PDOStatement::class);
        $skillStatement = $this->createMock(PDOStatement::class);
        $typeStatement = $this->createMock(PDOStatement::class);

        $pdo->expects($this->exactly(3))
            ->method("prepare")
            ->willReturnOnConsecutiveCalls($interestStatement, $skillStatement, $typeStatement);

        foreach ([
            [$interestStatement, 1],
            [$skillStatement, 2],
            [$typeStatement, 3]
        ] as [$statement, $id]) {
            $statement->expects($this->once())
                ->method("execute")
                ->with(["id" => $id]);
            $statement->expects($this->once())
                ->method("fetchColumn")
                ->willReturn(1);
        }

        $input = [
            "name" => "Alex Volunteer",
            "location" => "Newcastle",
            "interests" => [1],
            "skills" => [2],
            "availability" => ["Monday"],
            "type_preference_id" => 3
        ];
        $errors = validateProfile($input, $pdo);
        $this->check("P01 valid profile and references", true, $errors === []);
        $this->assertSame([], $errors);
    }

    public function testValidateProfileRejectsMissingRequiredAndInvalidFields(): void
    {
        $pdo = $this->createMock(PDO::class);
        $pdo->expects($this->never())->method("prepare");

        $input = [
            "name" => "",
            "location" => " ",
            "interests" => [],
            "skills" => "not-a-list",
            "availability" => [],
            "type_preference_id" => "invalid"
        ];
        $errors = validateProfile($input, $pdo);
        $this->check("P02 missing and invalid fields", false, $errors === []);
        $this->assertSame([
            "name" => "Name is required and must be less than 100 characters",
            "location" => "Location is required",
            "interests" => "At least one interest is required",
            "skills" => "Skills must be a list",
            "availability" => "At least one availability day is required",
            "type_preference_id" => "Select a valid volunteering type"
        ], $errors);
    }

    public function testValidateProfileRejectsUnavailableInterestReference(): void
    {
        $pdo = $this->createMock(PDO::class);
        $interestStatement = $this->createMock(PDOStatement::class);
        $skillStatement = $this->createMock(PDOStatement::class);

        $pdo->expects($this->exactly(2))
            ->method("prepare")
            ->willReturnOnConsecutiveCalls($interestStatement, $skillStatement);
        $interestStatement->expects($this->once())
            ->method("execute")
            ->with(["id" => 1]);
        $interestStatement->expects($this->once())
            ->method("fetchColumn")
            ->willReturn(0);
        $skillStatement->expects($this->never())->method("execute");

        $input = [
            "name" => "Alex Volunteer",
            "location" => "Newcastle",
            "interests" => [1],
            "skills" => [],
            "availability" => ["Tuesday"],
            "type_preference_id" => null
        ];
        $errors = validateProfile($input, $pdo);
        $this->check("P03 unavailable interest", false, $errors === []);
        $this->assertSame([
            "interests" => "One or more selected interests are unavailable"
        ], $errors);
    }

    private function check(string $label, bool $expected, bool $actual): void
    {
        echo ($actual === $expected ? "PASS " : "FAIL ") . $label . PHP_EOL;
        $this->assertSame($expected, $actual, $label);
    }
}