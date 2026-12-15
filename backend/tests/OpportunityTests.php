<?php declare(strict_types=1);

use PHPUnit\Framework\TestCase;

require_once __DIR__ . "/../functions.php";

final class OpportunityTests extends TestCase
{
    public function testValidateOrganisationAcceptsValidNameAndDescription(): void
    {
        $input = [
            "name" => "North East Volunteers",
            "description" => "Supporting local communities."
        ];
        $errors = validateOrganisation($input);

        $this->check("O01 normal organisation", true, $errors === []);
        $this->assertSame([], $errors);
    }

    public function testValidateOrganisationAcceptsNameAt255Characters(): void
    {
        $input = [
            "name" => str_repeat("x", 255),
            "description" => ""
        ];
        $errors = validateOrganisation($input);

        $this->check("O02 255 character organisation name", true, $errors === []);
        $this->assertSame([], $errors);
    }

    public function testValidateOrganisationRejectsEmptyNameAndInvalidDescription(): void
    {
        $input = [
            "name" => "   ",
            "description" => ["not", "text"]
        ];
        $errors = validateOrganisation($input);

        $this->check("O03 empty organisation name", false, !isset($errors["name"]));
        $this->check("O04 non-text description", false, !isset($errors["description"]));
        $this->assertSame([
            "name" => "Organisation name is required and must be no more than 255 characters",
            "description" => "Description must be text no longer than 2000 characters"
        ], $errors);
    }

    public function testValidateOrganisationRejectsNameAndDescriptionOverLimits(): void
    {
        $input = [
            "name" => str_repeat("x", 256),
            "description" => str_repeat("d", 2001)
        ];
        $errors = validateOrganisation($input);

        $this->check("O05 256 character organisation name", false, $errors === []);
        $this->check("O06 2001 character description", false, $errors === []);
        $this->assertSame([
            "name" => "Organisation name is required and must be no more than 255 characters",
            "description" => "Description must be text no longer than 2000 characters"
        ], $errors);
    }

    public function testValidateOpportunityAcceptsValidData(): void
    {
        $input = $this->validOpportunityInput();
        $errors = validateOpportunity($input, $this->pdoWithReferenceResults([1, 1, 1]));

        $this->check("O07 valid opportunity and references", true, $errors === []);
        $this->assertSame([], $errors);
    }

    public function testValidateOpportunityRejectsMissingAndinvalidFields(): void
    {
        $pdo = $this->createMock(PDO::class);
        $pdo->expects($this->never())->method("prepare");

        $input = [
            "name" => "",
            "description" => [],
            "organisation" => " ",
            "start_datetime" => null,
            "end_datetime" => null,
            "location" => "",
            "capacity" => 0,
            "sector_id" => 0,
            "type_id" => 0,
            "skills" => "not-a-list"
        ];
        $errors = validateOpportunity($input, $pdo);

        $this->check("O08 missing and invalid opportunity fields", false, $errors === []);
        $this->assertSame([
            "name" => "Name is required and must be less than 100 characters",
            "description" => "Description is required and must be no more than 5000 characters",
            "organisation" => "Organisation is required",
            "start_datetime" => "Start date and time is required and must be a valid date",
            "end_datetime" => "End date and time is required and must be a valid date",
            "location" => "Location is required",
            "capacity" => "Capacity is required and must be a positive number",
            "sector_id" => "Sector ID is required and must be a number",
            "type_id" => "Type ID is required and must be a number",
            "skills" => "Skills must be a list"
        ], $errors);
    }

    public function testValidateOpportunityRejectsEndBeforeStart(): void
    {
        $input = $this->validOpportunityInput();
        $start = new DateTimeImmutable($input["start_datetime"]);
        $input["end_datetime"] = $start->modify("-1 hour")->format("Y-m-d H:i:s");
        $errors = validateOpportunity($input, $this->pdoWithReferenceResults([1, 1, 1]));

        $this->check("O09 end before start", false, $errors === []);
        $this->assertSame([
            "end_datetime" => "End date and time must be later than the start"
        ], $errors);
    }

    private function validOpportunityInput(): array
    {
        $start = (new DateTimeImmutable("+1 day"))->setTime(10, 0);

        return [
            "name" => "Community Garden Support",
            "description" => "Help prepare the community garden for spring.",
            "organisation" => "North East Volunteers",
            "start_datetime" => $start->format("Y-m-d H:i:s"),
            "end_datetime" => $start->modify("+2 hours")->format("Y-m-d H:i:s"),
            "location" => "Newcastle",
            "capacity" => 8,
            "sector_id" => 1,
            "type_id" => 1,
            "skills" => [2]
        ];
    }

    private function pdoWithReferenceResults(array $results): PDO
    {
        $pdo = $this->createMock(PDO::class);
        $statements = [];

        foreach ($results as $result) {
            $statement = $this->createMock(PDOStatement::class);
            $statement->expects($this->once())
                ->method("execute");
            $statement->expects($this->once())
                ->method("fetchColumn")
                ->willReturn($result);
            $statements[] = $statement;
        }

        $pdo->expects($this->exactly(count($statements)))
            ->method("prepare")
            ->willReturnOnConsecutiveCalls(...$statements);

        return $pdo;
    }

    private function check(string $label, bool $expected, bool $actual): void
    {
        echo ($actual === $expected ? "PASS " : "FAIL ") . $label . PHP_EOL;
        $this->assertSame($expected, $actual, $label);
    }
}
