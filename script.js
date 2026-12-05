const services=[['✧','Custom websites','A professional online home for your business.'],['◷','Online booking','Make scheduling easier for your customers.'],['◇','Payment integration','Connect trusted payment providers.'],['▦','Admin dashboards','Manage your content and appointments.'],['↻','Website maintenance','Keep your website updated after launch.'],['↗','Search visibility','Build a strong foundation for search engines.']];document.querySelector('#servicesGrid').innerHTML=services.map(([i,t,d])=>`<article class="card"><span class="symbol">${i}</span><h3>${t}</h3><p>${d}</p></article>`).join('');const prices=[['Starter','$350+','Single-page website','A polished online presence for new businesses, freelancers and professionals who want customers to find and contact them easily.',['Custom design','Mobile-friendly layout','Contact form','Basic SEO setup']],['Business','$750+','Up to four pages','A complete business website that showcases your services, builds credibility and gives customers a clear reason to choose you.',['Everything in Starter','Photo gallery','Business services pages','Custom branding']],['Advanced','$1,500+','Custom functionality','A tailored website for businesses that need more than an online presence, with interactive tools that simplify everyday operations.',['Booking systems','Payment integrations','Admin dashboard','Database features']]];document.querySelector('#prices').innerHTML=prices.map(([t,p,d,desc,f])=>`<article class="card"><div class="eyebrow">${t}</div><div class="price">${p}</div><h3>${d}</h3><p class="description">${desc}</p><ul>${f.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn secondary" href="#contact">Get a quote</a></article>`).join('');document.querySelector('#steps').innerHTML=[['Consultation','We discuss your business, vision and goals to determine the right solution for your website.'],['Proposal','You receive a detailed proposal outlining the project scope, pricing and estimated timeline.'],['Development','Your website is carefully designed and developed around your brand and business needs.'],['Review','You preview your website and provide feedback before we finalize the design.'],['Launch','Your website is thoroughly tested and prepared for a smooth public launch.'],['Ongoing Support','Optional maintenance and technical support help keep your website running smoothly.']].map(([t,d],i)=>`<div class="step"><b>0${i+1}</b><h3>${t}</h3><p>${d}</p></div>`).join('');document.querySelector('#faqs').innerHTML=[['Do I need coding experience?','No. The technical work is handled for you.'],['How long does it take?','Timing depends on scope, content and feedback. A timeline is included in your proposal.'],['Will I own my website?','Ownership, source code and transfer rights are defined in your written agreement.'],['Are monthly payments required?','Maintenance is optional unless agreed otherwise. Hosting and domains may have recurring costs.'],['Can I accept bookings and payments?','These can be scoped into eligible custom projects.'],['What if I need changes?','Revision limits and additional work are agreed in advance.'],['Will I receive email notifications from my website?','Contact and inquiry forms can be configured to send submission details directly to your designated business email. Any service fees and setup requirements will be outlined in your proposal.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');const theme=document.querySelector('#theme');theme.onclick=()=>{const dark=document.body.classList.toggle('dark');theme.textContent=dark?'☾ Nox':'☀ Lumos';theme.setAttribute('aria-pressed',dark)};document.querySelectorAll('.links a').forEach(a=>a.onclick=()=>document.querySelector('.links').classList.remove('open'));const email=document.querySelector('#email'),feedback=document.querySelector('#email-feedback');function validateEmail(){const value=email.value.trim();const valid=/^[^\s@]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(value)&&!email.validity.typeMismatch;email.setCustomValidity(valid?'':'Please provide a valid email address.');email.setAttribute('aria-invalid',String(!valid));feedback.className=valid?'email-ok':'email-error';feedback.textContent=valid?'Email format looks good.':'Please provide a valid email address (e.g. you@example.com).';return valid}email.addEventListener('input',validateEmail);email.addEventListener('blur',validateEmail);email.addEventListener('invalid',validateEmail);const form=document.querySelector('#inquiry');
const status=document.querySelector('#status');
const submit=form.querySelector('button[type="submit"]');
form.onsubmit=async e=>{
 e.preventDefault();
 if(!validateEmail() || !form.reportValidity()) return;
 if(form.action.includes('YOUR_FORM_ID')){status.textContent='Online inquiries are not configured yet. Please try again later.';return;}
 submit.disabled=true;submit.textContent='Sending…';status.textContent='Sending your inquiry…';
 try{
  const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
  if(!response.ok) throw new Error('Submission failed');
  form.reset();email.setCustomValidity('');email.removeAttribute('aria-invalid');feedback.className='';feedback.textContent='Please enter an email address you can access.';
  status.textContent='Thank you for reaching out! Your inquiry has been submitted. I look forward to discussing your project.';
 }catch(error){status.textContent='We could not send your inquiry. Please try again.';}
 finally{submit.disabled=false;submit.textContent='Send inquiry ↗';}
};

// CODE LUMOS — animated statistics and continuous testimonials
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        const end = Number(target.dataset.count), start = performance.now();
        function tick(now) {
          const progress = Math.min((now-start)/1100,1);
          target.textContent = Math.round(end*(1-Math.pow(1-progress,3)));
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, {threshold: .5});
    document.querySelectorAll('.cl-stat [data-count]').forEach(el => observer.observe(el));
  }
  // Add genuine approved reviews here: {name:'...', business:'...', quote:'...', rating:5}
  const reviews = [];
  // Preview with index.html?previewReviews=1. Never shown by default.
  const preview = new URLSearchParams(location.search).get('previewReviews') === '1';
  const samples = [
    {name:'Website design',business:'Sample layout',quote:'Space for a genuine review about the website design experience.'},
    {name:'Communication',business:'Sample layout',quote:'Space for genuine feedback about collaboration and communication.'},
    {name:'Custom solutions',business:'Sample layout',quote:'Space for a genuine review about business tools and functionality.'}
  ];
  const items = preview ? samples : reviews;
  if (!items.length) return;
  const section = document.querySelector('#testimonials');
  const track = document.querySelector('#cl-review-track');
  const layout = section.querySelector('.cl-review-layout');
  const toggle = document.querySelector('#cl-review-toggle');
  section.hidden = false;
  document.querySelector('#cl-review-note').hidden = !preview;
  const group = document.createElement('div'); group.className = 'cl-review-group';
  items.forEach(review => {
    const card = document.createElement('article'); card.className = 'card cl-review-card';
    const stars = document.createElement('div'); stars.className = 'cl-review-stars';
    if (Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5) {
      stars.textContent = '★'.repeat(review.rating); stars.setAttribute('aria-label',`${review.rating} out of 5 stars`); card.append(stars);
    }
    const quote = document.createElement('p'); quote.textContent = review.quote;
    const name = document.createElement('strong'); name.textContent = review.name;
    const business = document.createElement('small'); business.style.display='block'; business.textContent=review.business;
    card.append(quote,name,business); group.append(card);
  });
  track.append(group);
  const clone = group.cloneNode(true); clone.setAttribute('aria-hidden','true'); track.append(clone);
  // Avoid blank space when only a few reviews are available.
  function updateMotion() {
    const enough = group.offsetHeight >= section.querySelector('.cl-review-window').clientHeight;
    toggle.hidden = !enough || reduced.matches;
    if (!enough || reduced.matches) layout.classList.add('is-paused');
    else layout.classList.toggle('is-paused',toggle.getAttribute('aria-pressed')==='true');
  }
  toggle.addEventListener('click', () => {
    const paused = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.textContent = paused ? 'Resume scrolling' : 'Pause scrolling';
    updateMotion();
  });
  window.addEventListener('resize',updateMotion); reduced.addEventListener('change',updateMotion); updateMotion();
})();
