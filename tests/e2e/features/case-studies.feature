# Skipped automatically until the content file has an active featured study.
@requires-case-studies
Feature: Case Studies
  As a visitor
  I want to browse case studies from the homepage and the case studies page
  So I can read how the work was approached and what it achieved

  Scenario: Home page shows the Case Studies section with cards
    Given I open the portfolio homepage
    When I scroll to the Case Studies section
    Then I should see the Case Studies section
    And I should see at least one case study card

  Scenario: Clicking a case study card opens its entry on the case studies page
    Given I open the portfolio homepage
    When I scroll to the Case Studies section
    And I click the first case study card
    Then the URL should point to a case study on the case studies page
    And the matching case study should be visible and targeted

  Scenario: View all link lists every case study
    Given I open the portfolio homepage
    When I scroll to the Case Studies section
    And I follow the View all case studies link if it is shown
    Then the case studies page should list an article for every card

  Scenario: Cases navigation bubble scrolls to the section from the homepage
    Given I open the portfolio homepage
    When I click the Cases navigation bubble
    Then the Case Studies section should be in view

  Scenario: Cases navigation bubble returns to the section from the case studies page
    Given I open the case studies page
    When I click the Cases navigation bubble
    Then the Case Studies section should be in view

  Scenario: Back to home link returns to the homepage
    Given I open the case studies page
    When I click the Back to home link
    Then I should see the Hero section
    And I should be on the portfolio homepage
