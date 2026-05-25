import pytest
from django.contrib.auth import get_user_model
from apps.opportunities.models import JobOffer, Application

User = get_user_model()


@pytest.mark.django_db
class TestOpportunities:
    def setup_method(self):
        self.employer = User.objects.create_user(email='employer@test.com', username='employer', password='test')
        self.applicant = User.objects.create_user(email='applicant@test.com', username='applicant', password='test')

    def test_create_job_offer(self):
        offer = JobOffer.objects.create(
            author=self.employer,
            title='Chercheur en IA',
            offer_type='cdi',
            description='Poste de chercheur',
            location='Paris',
            remote='full',
        )
        assert offer.pk is not None
        assert offer.title == 'Chercheur en IA'

    def test_apply_to_offer(self):
        offer = JobOffer.objects.create(
            author=self.employer,
            title='Data Scientist',
            offer_type='cdi',
            description='Poste',
            location='Remote',
            remote='full',
        )
        application = Application.objects.create(
            applicant=self.applicant,
            offer=offer,
            cover_letter='Je postule!'
        )
        assert application.status == 'sent'
        assert offer.applications.count() == 1

    def test_offer_str(self):
        offer = JobOffer.objects.create(
            author=self.employer,
            title='Stratest',
            offer_type='cdi',
            description='Test',
            location='Paris',
            remote='full',
        )
        assert 'Stratest' in str(offer)
